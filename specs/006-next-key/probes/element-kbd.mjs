// Kbd: does a chord copy as one line, does a key hide, what is it called, and does a drawing exist that does better.
import { execFileSync } from 'node:child_process'
import { probe } from './browser.mjs'

// The brief's candidate: inline text, a margin between keys, centring by text. INLINE-BLOCK is the variant that moves whole.
const caps = `kbd:not(:has(kbd)) { display: inline-block; text-align: center; align-content: center; }`
const gaps = `kbd > kbd:not(:first-child) { margin-inline-start: var(--ins-kbd-chord-gap); } kbd > kbd:not(:last-child) { margin-inline-end: var(--ins-kbd-chord-gap); }`
const candidates = {
  inline: `${caps} kbd:has(kbd) { display: inline; } ${gaps}`,
  block: `${caps} kbd:has(kbd) { display: inline-block; } ${gaps}`,
}
const chord = '<kbd><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd>'
const sentence = `<p id="s">Press ${chord} to print.</p><p id="l">Press <kbd>Esc</kbd> to close.</p><textarea></textarea>`
const item = `<button commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button><span>Print</span>${chord}</button><button><span>Close</span><kbd>Esc</kbd></button></insufferable-menu><button id="b">Print ${chord}</button>`

// Every key's box and legend, inside its nearest block, and that block's own size.
const boxes = () => [...document.querySelectorAll('kbd')].flatMap((key) => {
  let block = key.parentElement
  while (block.parentElement && /^(inline|contents)/.test(getComputedStyle(block).display) || block.matches('kbd')) block = block.parentElement
  const o = block.getBoundingClientRect()
  if (!key.getClientRects().length) return []
  const r = key.getBoundingClientRect()
  const range = document.createRange()
  range.selectNodeContents(key)
  const t = range.getBoundingClientRect()
  const cap = key.querySelector('kbd') ? [] : [r.x - o.x, r.y - o.y, r.width, r.height]
  return [{ name: `${block.localName}:${key.textContent}`, n: [...cap, t.x - o.x, t.y - o.y, o.width, o.height] }]
})
const differs = (a, b) => a.flatMap((x, i) => {
  const d = x.n.map((v, j) => Math.round((b[i].n[j] - v) * 10) / 10)
  return d.some((v) => Math.abs(v) > 0.5) ? [`${x.name} [${d}]`] : []
})

const clip = () => execFileSync('osascript', ['-e', 'clipboard info']).toString()
const mine = execFileSync('pbpaste')
const onlyText = !/picture|TIFF|PNG|furl|RTF|HTML/i.test(clip())

await probe('kbd', async ({ page, blank, base, see, expect, engine }) => {
  const fresh = async (html, css, options) => {
    await blank(html, options)
    if (css) await page.addStyleTag({ content: css })
    await page.evaluate(() => document.fonts.ready)
  }
  const copy = async () => {
    const read = await page.evaluate(() => Object.fromEntries(['s', 'l'].map((id) => {
      getSelection().selectAllChildren(document.getElementById(id))
      return [id, { selection: getSelection().toString(), innerText: document.getElementById(id).innerText }]
    })))
    if (!onlyText) return read
    for (const id of ['s', 'l']) {
      await page.evaluate((id) => { document.activeElement.blur(); getSelection().selectAllChildren(document.getElementById(id)) }, id)
      await page.keyboard.press('Meta+c')
      await page.fill('textarea', '')
      await page.focus('textarea')
      await page.keyboard.press('Meta+v')
      read[id].pasted = await page.inputValue('textarea')
    }
    return read
  }

  // 1 and 2: copying
  for (const [name, css, options] of [['shipped', ''], ['no stylesheet', '', { css: false }], ['inline', candidates.inline], ['block', candidates.block]]) {
    await fresh(sentence, css, options)
    const got = await copy()
    see(`copy, ${name}`, got)
    expect(`the chord's sentence on one line, ${name}`, [got.s.selection, got.s.pasted ?? got.s.selection].every((t) => !t.includes('\n')), name !== 'shipped')
  }

  // 2: the picture
  for (const width of [1280, 320]) {
    for (const dir of ['ltr', 'rtl']) {
      await page.setViewportSize({ width, height: 900 })
      const shots = {}
      for (const [name, css] of [['shipped', ''], ['inline', candidates.inline], ['block', candidates.block]]) {
        for (const where of ['dev', 'menu']) {
          if (where === 'dev') {
            await page.goto(`${base}/dev/kbd.html`)
            await page.evaluate(() => document.fonts.ready)
          } else await fresh(item)
          if (css) await page.addStyleTag({ content: css })
          await page.evaluate(([dir, where]) => { document.documentElement.dir = dir; document.querySelector(where === 'dev' ? '#save-hint' : '#m').showPopover() }, [dir, where])
          await page.waitForTimeout(400)
          shots[`${name} ${where}`] = await page.evaluate(boxes)
        }
      }
      for (const name of ['inline', 'block']) for (const where of ['dev', 'menu']) {
        const d = differs(shots[`shipped ${where}`], shots[`${name} ${where}`])
        see(`${name}, ${where}, ${width} ${dir}: ${d.length} of ${shots[`shipped ${where}`].length} keys moved [dx,dy,dw,dh,textx,texty,blockw,blockh]`, d.slice(0, 6))
      }
    }
  }

  // 2: a chord at the end of a line that has no room for it
  for (const [name, css] of [['shipped', ''], ['inline', candidates.inline], ['block', candidates.block]]) {
    await fresh(`<p style="inline-size:15ch">Now press ${chord} twice.</p><p id="long" style="inline-size:9ch"><kbd><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>Page Down</kbd></kbd></p>`, css)
    const wrapped = await page.evaluate(() => [
      [...document.querySelectorAll('p:not(#long) kbd kbd')].map((k) => Math.round(k.getBoundingClientRect().y)),
      [...document.querySelectorAll('#long kbd kbd')].map((k) => Math.round(k.getBoundingClientRect().y)),
      document.getElementById('long').getBoundingClientRect().height,
    ])
    see(`wrap, ${name}: top of each key in a narrow line, then in the long chord, and its height`, wrapped)
    expect(`a short chord stays whole, ${name}`, wrapped[0][0] === wrapped[0][1], name !== 'inline')
  }

  // 2: white space typed inside a chord, which a flex row drops
  const widths = {}
  for (const [name, css] of [['shipped', ''], ['block', candidates.block]]) {
    await fresh(`<p><kbd id="tight"><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd></p><p><kbd id="spaced">\n  <kbd>Ctrl</kbd> + <kbd>P</kbd>\n</kbd></p>`, css)
    widths[name] = await page.evaluate(() => ['tight', 'spaced'].map((id) => {
      const keys = [...document.getElementById(id).children]
      return Math.round(keys[1].getBoundingClientRect().x - keys[0].getBoundingClientRect().right)
    }))
    see(`room between the two keys, ${name}: without and with spaces`, widths[name])
  }
  expect('shipped ignores the spaces', widths.shipped[1] === widths.shipped[0], true)
  expect('the candidate shows them', widths.block[1] > widths.block[0], true)

  // 3: names
  for (const [name, css, options] of [['shipped', ''], ['inline', candidates.inline], ['block', candidates.block], ['no stylesheet', '', { css: false }]]) {
    await fresh(item, css, options)
    await page.evaluate(() => document.getElementById('m').showPopover())
    see(`name, ${name}`, await page.locator('body').ariaSnapshot())
    see(`innerText of the button and the first menu item, ${name}`, await page.evaluate(() => [document.getElementById('b').innerText, document.querySelector('#m button').innerText]))
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see(`CDP name, ${name}`, nodes.filter((n) => !n.ignored && /button|menuitem/.test(n.role?.value)).map((n) => n.name?.value))
    }
  }

  // 4: hidden, and a writer's own rule for a phone
  const hid = `<p>a <kbd hidden>Esc</kbd> b <kbd hidden><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd> c</p>`
  const shown = () => page.evaluate(() => [...document.querySelectorAll('p > kbd')].map((k) => [getComputedStyle(k).display, k.getClientRects().length > 0]))
  await fresh(hid)
  expect('hidden keys, shipped: display, drawn', await shown(), [['inline-grid', true], ['inline-flex', true]])
  see('hidden keys, picture', (await page.locator('p').screenshot({ path: `${process.env.TMPDIR ?? '/tmp/'}insufferable-kbd-hidden-${engine}.png` })).length)
  await fresh(hid, 'kbd[hidden] { display: none; }')
  expect('hidden keys, with kbd[hidden]', await shown(), [['none', false], ['none', false]])
  await fresh(hid.replaceAll(' hidden', ''), 'kbd { display: none; }')
  expect('a writer\'s unlayered kbd { display: none }', await shown(), [['none', false], ['none', false]])

  // 5: forced colours
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    await fresh(`<p id="s">Press ${chord} or <kbd>Esc</kbd>.</p>`)
    see('forced colours: edge of a cap', await page.$eval('kbd kbd', (k) => [getComputedStyle(k).borderTopWidth, getComputedStyle(k).borderTopColor, getComputedStyle(k).backgroundColor, getComputedStyle(document.body).backgroundColor]))
    await page.locator('p').screenshot({ path: `${process.env.TMPDIR ?? '/tmp/'}insufferable-kbd-forced-${engine}.png` })
    await page.emulateMedia({ forcedColors: 'none' })
  }

  // 6: who listens (the control for the paragraph)
  await blank('<button>Print <kbd>P</kbd></button>')
  await page.evaluate(() => { window.n = 0; document.querySelector('button').onclick = () => window.n++ })
  await page.keyboard.press('p')
  await page.$eval('button', (b) => b.setAttribute('aria-keyshortcuts', 'P'))
  await page.keyboard.press('p')
  expect('presses after P, without and with aria-keyshortcuts', await page.evaluate(() => window.n), 0)
  await page.click('button')
  expect('control: a click counts', await page.evaluate(() => window.n), 1)
})

if (onlyText) execFileSync('pbcopy', { input: mine })
console.log(`\nclipboard ${onlyText ? 'was text, copied for real and put back' : 'held more than text: no real copy was made'}`)
