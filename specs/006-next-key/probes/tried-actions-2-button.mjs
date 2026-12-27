// "Button" and "Button, one that is unavailable" of elements/actions.md, tried by the worker who would be handed them.
//   node tried-actions-2-button.mjs [faults|forced|unavailable|cascade ...]
import { probe } from './browser.mjs'
import { copy, test, serve, nameOf, pixels, SHIPPED } from './tried-actions-2-copy.mjs'

const only = process.argv.slice(2), want = (n) => !only.length || only.includes(n)
const { at, css: BUILT } = copy('button')
console.log('patched copy, its tests:', test(at))
// The unrun rule, written where the plan says: inside the forced-colors block button.patch makes.
const RULE = `&[aria-disabled='true'] { color: GrayText; border-color: GrayText; }`
const GRAY = BUILT.replace(/(@media \(forced-colors: active\) \{)(\s*&\[aria-busy='true'\]::after)/, `$1 ${RULE} $2`)
if (GRAY === BUILT) throw new Error('the override did not land')
if (want('unavailable')) {
  const { writeFileSync, readFileSync } = await import('node:fs')
  const f = `${at}/src/components/button.css`, was = readFileSync(f, 'utf8')
  writeFileSync(f, was.replace(/@media \(forced-colors: active\) \{/, `$&\n    ${RULE}`))
  console.log('with the GrayText rule in the source, the tests:', test(at))
  writeFileSync(f, was)
}
const x = '<insufferable-icon name="x"></insufferable-icon>'
const scripts = '<script type="module" src="/dist/components/icon.js"></script>'
const still = '<style>*,*::before,*::after{transition:none!important}</style>'
const ready = async (page) => { await page.evaluate(() => Promise.all([document.fonts.ready, customElements.whenDefined('insufferable-icon')])) }

const show = async (page, blank, css, html) => { await serve(page, css); await blank(still + html + scripts); await ready(page); await page.mouse.move(0, 0) }

if (want('faults')) await probe('button faults', async ({ page, blank, engine, see, expect }) => {
  // Name, the plan's smallest case as written.
  for (const [tag, css] of [['shipped', SHIPPED], ['built', BUILT]]) {
    await show(page, blank, css, '<button type="button" title="What is running" aria-busy="true"><span>Status</span></button>')
    expect(`${tag}: name of the plan's busy case`, await nameOf(page, engine, 'button'), tag === 'shipped' ? 'What is running' : 'Status')
  }
  // Squeeze, in the dialog of dialog.md with a long title, and a drawer (the neighbour that borrows the header).
  for (const cls of ['', 'drawer']) for (const title of ['Edit', 'Edit the recipe for quince paste that grandmother wrote down']) {
    const got = []
    for (const css of [SHIPPED, BUILT]) {
      await show(page, blank, css, `<dialog id="d" class="${cls}" aria-labelledby="t"><header><h2 id="t">${title}</h2><button type="button" class="plain" aria-label="Close">${x}</button></header><form method="dialog"><footer><button class="plain">Cancel</button><button class="solid">Save</button></footer></form></dialog>`)
      await page.evaluate(() => d.showModal())
      got.push(await page.$$eval('button', (b) => b.map((e) => e.getBoundingClientRect().width.toFixed(0))))
    }
    see(`${cls || 'dialog'}, ${title.length} letters: widths close, cancel, save (shipped, built)`, got)
    expect('built close is square', got[1][0], '34')
    expect('other buttons as before, to the pixel Firefox rounds', got[1].slice(1).every((w, i) => Math.abs(w - got[0][i + 1]) <= 1), true)
  }
  // Shadow root.
  for (const [tag, css] of [['shipped', SHIPPED], ['built', BUILT]]) {
    await blank('<div id="h"></div>', { css: false })
    const got = await page.evaluate((css) => {
      const tree = h.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet(); sheet.replaceSync(css); tree.adoptedStyleSheets = [sheet]
      tree.innerHTML = '<button>a</button><insufferable-tabs><button>t</button></insufferable-tabs><insufferable-menu><button>m</button></insufferable-menu><table><tr><th aria-sort="none"><button>s</button></th></tr></table><insufferable-calendar><table><tr><td><button>day</button></td></tr></table><button>head</button></insufferable-calendar>'
      return [...tree.querySelectorAll('button')].map((b) => `${b.textContent}:${getComputedStyle(b).minBlockSize === '34px'}`).join(' ')
    }, css)
    see(`${tag}: shadow root, button rules reach`, got)
    if (tag === 'built') expect('built: the free button and the calendar head only', got, 'a:true t:false m:false s:false day:false head:true')
  }
  // Negative control: ordinary colours, a busy button at rest and in reduced motion.
  for (const reduce of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion: reduce })
    const got = []
    for (const css of [SHIPPED, BUILT]) {
      await show(page, blank, css, '<button type="button" aria-busy="true">Status</button><button class="solid" aria-busy="true">Status</button><button aria-pressed="true" aria-busy="true">Status</button>')
      got.push(await page.$$eval('button', (b) => b.map((e) => { const s = getComputedStyle(e, '::after'); return [s.animationName, s.borderTopColor, s.borderRightColor, s.borderBottomStyle, getComputedStyle(e).position].join(' ') })))
    }
    expect(`ring unchanged in ordinary colours, motion ${reduce}`, got[1], got[0])
    if (reduce === 'reduce') expect('and stands still', got[1].every((r) => r.startsWith('none')), true)
  }
})

const VARIANTS = ['', 'solid', 'plain'].flatMap((k) => [['icon', x], ['words', 'Bold'], ['both', `${x} Bold`]].map(([c, inner]) => ({ k, c, inner })))
const html = (attr) => VARIANTS.map((v) => `<p><button type="button" class="${v.k}" ${v.c === 'icon' ? 'aria-label="Bold"' : ''} ${attr}>${v.inner}</button></p>`).join('')
const shots = async (page) => { const out = []; for (const b of await page.locator('button').all()) out.push(await b.screenshot({ animations: 'disabled' })); return out }

if (want('forced')) await probe('button forced colours', async ({ page, blank, engine, see, expect }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme })
    for (const [tag, css] of [['shipped', SHIPPED], ['built', BUILT]]) {
      const got = []
      for (const p of ['false', 'true']) { await show(page, blank, css, html(`aria-pressed="${p}"`)); got.push(await shots(page)) }
      const d = []; for (let i = 0; i < got[0].length; i++) d.push(await pixels(page, got[0][i], got[1][i]))
      see(`${scheme} ${tag}: pixels between off and on, 9 variants`, d)
      if (tag === 'built') expect('all nine told apart', d.every((n) => n > 20), true)
      // The ring over words in a span and over bare words.
      for (const [what, inner] of [['span', '<span>Status</span>'], ['bare', 'Status']]) {
        const at = []
        for (const [delay, ring] of [['0ms', true], ['-250ms', true], ['0ms', false]]) {
          await serve(page, css)
          await blank(`<style>*,*::after{animation-play-state:paused!important;animation-delay:${delay}!important}${ring ? '' : 'button::after{content:none!important}'}</style><button type="button" aria-busy="true">${inner}</button>`)
          await page.evaluate(() => document.fonts.ready); at.push(await page.locator('button').screenshot({ animations: 'allow' }))
        }
        see(`${scheme} ${tag}: ring over ${what}, pixels drawn / changed by a quarter turn`, [await pixels(page, at[0], at[2]), await pixels(page, at[0], at[1])])
      }
    }
  }
}, { engines: ['chromium', 'firefox'] })

if (want('unavailable')) {
  // The break, and the two words that mend it: an unavailable button that is also busy.
  await probe('unavailable and busy', async ({ page, blank, expect }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    const mend = GRAY.replace("&[aria-disabled='true'] { color: GrayText", "&[aria-disabled='true']:not([aria-busy='true']) { color: GrayText")
    for (const [tag, css] of [['patched', BUILT], ['gray', GRAY], ['mended', mend]]) {
      await show(page, blank, css, '<button type="button" aria-busy="true" aria-disabled="true">Saving the draft</button>')
      const clear = await page.$eval('button', (b) => getComputedStyle(b).color === 'rgba(0, 0, 0, 0)')
      expect(`firefox, ${tag}: the words stay clear`, clear, tag !== 'gray')
    }
  }, { engines: ['firefox'] })
  await probe('unavailable', async ({ page, blank, see, expect }) => {
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme: scheme })
      for (const [tag, css] of [['shipped', SHIPPED], ['patched', BUILT], ['patched+gray', GRAY]]) {
        for (const [what, extra] of [['plain toggle state', ''], ['pressed', 'aria-pressed="true"']]) {
          const got = []
          for (const dis of ['', 'aria-disabled="true"']) { await show(page, blank, css, html(`${extra} ${dis}`)); got.push(await shots(page)) }
          const d = []; for (let i = 0; i < got[0].length; i++) d.push(await pixels(page, got[0][i], got[1][i]))
          see(`${scheme} ${tag} ${what}: pixels between available and not`, d)
          if (tag === 'patched+gray') expect('all told apart', d.every((n) => n > 20), true)
          if (tag === 'shipped' && !extra) expect('shipped: the failing case, alike', d.every((n) => n === 0), true)
        }
      }
    }
    // Combinations the rule meets: busy, native disabled, count and key, and the excluded neighbours.
    await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' })
    const mix = '<p><button id="busy" type="button" aria-busy="true" aria-disabled="true">Saving the draft</button></p><p><button id="ref" type="button" aria-busy="true">Saving the draft</button></p><p><button id="off" disabled>Save</button> <button id="aria" aria-disabled="true">Save</button> <button id="kids" aria-disabled="true"><insufferable-icon name="x"></insufferable-icon> Save <data value="3">3</data> <kbd>S</kbd></button></p><insufferable-menu><button id="menu" aria-disabled="true">Delete</button></insufferable-menu><table><tr><th aria-sort="none"><button id="sort" aria-disabled="true">Name</button></th></tr></table>'
    for (const [tag, css] of [['patched', BUILT], ['patched+gray', GRAY]]) {
      await show(page, blank, css, mix)
      see(`${tag}: colours`, await page.$$eval('button, button > *', (all) => all.map((e) => `${e.id || e.localName} ${getComputedStyle(e).color} ${e.matches('button') ? getComputedStyle(e).borderTopColor : ''}`)))
            if (process.env.SHOTS) { await show(page, blank, css, mix); await page.screenshot({ path: `${process.env.SHOTS}/${tag}-${page.context().browser().browserType().name()}.png` }) }
    }
    // Negative control: ordinary colours, nothing moves.
    await page.emulateMedia({ forcedColors: 'none' })
    const got = []; for (const css of [BUILT, GRAY]) { await show(page, blank, css, mix); got.push(await page.screenshot({ animations: 'disabled' })) }
    expect('ordinary colours: not a pixel', await pixels(page, got[0], got[1]), 0)
  }, { engines: ['chromium', 'firefox'] })
  await probe('unavailable: what webkit does with forced colours', async ({ page, blank, see }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await show(page, blank, GRAY, '<button aria-disabled="true">Save</button>')
    see('media matches, colour, border', await page.$eval('button', (b) => [matchMedia('(forced-colors: active)').matches, getComputedStyle(b).color, getComputedStyle(b).borderTopColor]))
  }, { engines: ['webkit'] })
}

// Leaving the scope loses proximity: any later or earlier rule of equal weight can now win. Every button of dev/, in each state.
if (want('cascade')) {
  const { readdirSync } = await import('node:fs')
  const { root } = await import('./tried-actions-2-copy.mjs')
  const PAGES = readdirSync(`${root}/dev`).filter((f) => f.endsWith('.html') && f !== 'density.html')
  const PROPS = ['color', 'background-color', 'border-top-color', 'border-top-width', 'border-bottom-width', 'border-top-style', 'border-radius', 'outline-color', 'outline-width', 'padding-left', 'padding-top', 'margin-top', 'margin-left', 'display', 'position', 'min-block-size', 'inline-size', 'block-size', 'column-gap', 'font', 'white-space', 'flex-shrink']
  await probe('cascade: every button of dev/, shipped against patched, in each state', async ({ page, base, engine, see, expect }) => {
    let total = 0; const off = {}
    const snap = () => page.evaluate((props) => [...document.querySelectorAll('button')].map((b, i) => props.map((p) => getComputedStyle(b).getPropertyValue(p))), PROPS)
    for (const name of PAGES) {
      const read = async (css) => {
        await serve(page, css); await page.goto(`${base}/dev/${name}`, { waitUntil: 'load' }); await page.waitForTimeout(400)
        await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' }); await page.mouse.move(0, 0)
        const out = { rest: await snap() }
        if (engine === 'chromium') {
          const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable')
          const { root: { nodeId } } = await cdp.send('DOM.getDocument')
          const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId, selector: 'button' })
          for (const state of ['hover', 'active', 'focus-visible']) {
            for (const id of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId: id, forcedPseudoClasses: [state] })
            out[state] = await snap()
          }
          for (const id of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId: id, forcedPseudoClasses: [] })
          await cdp.detach()
        }
        for (const [state, attr, value] of [['pressed', 'aria-pressed', 'true'], ['aria-disabled', 'aria-disabled', 'true'], ['busy', 'aria-busy', 'true'], ['disabled', 'disabled', '']]) {
          await page.evaluate(([a, v]) => { window.was = [...document.querySelectorAll('button')].map((b) => b.getAttribute(a)); document.querySelectorAll('button').forEach((b) => b.setAttribute(a, v)) }, [attr, value])
          out[state] = await snap()
          await page.evaluate((a) => document.querySelectorAll('button').forEach((b, i) => window.was[i] === null ? b.removeAttribute(a) : b.setAttribute(a, window.was[i])), attr)
        }
        out.labels = await page.$$eval('button', (all) => all.map((b) => `${b.parentElement.localName}.${b.parentElement.className}>${b.className}[${(b.ariaLabel ?? b.textContent).trim().slice(0, 20)}]`))
        return out
      }
      const a = await read(SHIPPED), b = await read(BUILT)
      total += a.labels.length
      for (const state of Object.keys(a)) if (state !== 'labels') a[state].forEach((row, i) => row.forEach((v, j) => {
        if (v !== b[state]?.[i]?.[j]) (off[`${state} ${PROPS[j]}: ${v} -> ${b[state]?.[i]?.[j]}`] ??= []).push(`${name} ${a.labels[i]}`)
      }))
    }
    see('buttons compared', total)
    for (const [k, v] of Object.entries(off)) see(k, [v.length, v.slice(0, 3)])
    expect('nothing differs but the icon button\'s flex', Object.keys(off).filter((k) => !/flex-shrink: 1 -> 0/.test(k)), [])
  }, { viewport: { width: 1280, height: 800 } })
}
