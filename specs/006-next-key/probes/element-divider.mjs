// Divider: does a bare <hr> draw exactly one line where an app puts it? node specs/006-next-key/probes/element-divider.mjs
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

const shots = tmpdir()

// Every container is 400px wide, so a whole line reads 400. The menu is as wide as it likes.
const two = '<p>A</p><hr><p>B</p>'
const box = (style, inner = two) => `<div id="c" style="inline-size:400px;${style}">${inner}</div>`
const layouts = {
  block: box(''),
  grid: box('display:grid'),
  gridStart: box('display:grid;justify-items:start'),
  column: box('display:flex;flex-direction:column'),
  columnStart: box('display:flex;flex-direction:column;align-items:start'),
  row: box('display:flex;align-items:center'),
  rowWrap: box('display:flex;flex-wrap:wrap;align-items:center'),
  toolbar: '<insufferable-toolbar id="c" style="inline-size:400px"><button>A</button><hr><button>B</button></insufferable-toolbar>',
  menu: '<insufferable-menu id="c" popover><button>New recipe</button><hr><button>Save</button></insufferable-menu>',
}
const fixes = {
  none: '',
  margin: 'hr{margin-inline:0}',
  size: 'hr{inline-size:100%}',
  stretch: 'hr{margin-inline:0;align-self:stretch;justify-self:stretch}',
}
// practical-pig/app/pick.html line 193, as written there, unlayered
const upright = 'insufferable-toolbar.bubble>hr{align-self:stretch;margin:var(--ins-space-1);border:0;border-inline-start:var(--ins-border-1) solid var(--ins-color-line)}'
const pig = '<insufferable-toolbar id="c" class="bubble" style="inline-size:fit-content;max-inline-size:400px"><button>A</button><button>B</button><hr><button>C</button><hr><button>D</button></insufferable-toolbar>'

const open = () => { const m = document.querySelector('insufferable-menu'); if (m) m.showPopover() }
const measure = () => {
  const c = document.querySelector('#c'), s = getComputedStyle(c)
  const room = c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
  const r = (e) => e.getBoundingClientRect()
  const hr = c.querySelector('hr')
  return { length: Math.round(r(hr).width), of: Math.round(room), top: getComputedStyle(hr).borderTopWidth }
}
// lines drawn across, and the room from the end of A to the start of B
const lines = () => {
  const hrs = [...document.querySelectorAll('#c hr')]
  const drawn = hrs.filter((h) => h.getClientRects().length && h.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(h).borderTopWidth) > 0).length
  const [a, b] = ['#a', '#b'].map((q) => document.querySelector(q)?.getBoundingClientRect())
  return a?.height && b?.height ? { drawn, room: Math.round(b.top - a.bottom) } : { drawn }
}

await probe('1 and 5. where it stands, today and with each rule', async ({ page, blank, see, expect }) => {
  for (const [fix, css] of Object.entries(fixes)) {
    const got = {}
    for (const [name, html] of Object.entries(layouts)) {
      await blank(`<style>${css}</style>${html}`)
      await page.evaluate(open)
      const m = await page.evaluate(measure)
      got[name] = `${m.length}/${m.of}`
      if (fix === 'none') expect(`${name}: line is whole`, m.length === m.of && m.top === '1px', name === 'block' || name === 'menu')
    }
    see(`rule ${fix}, length/room`, got)
    // the app's upright rule laid on top, in a toolbar
    await blank(`<style>${css}\n${upright}</style>${pig}`)
    const t = await page.evaluate(() => {
      const c = document.querySelector('#c'), hr = c.querySelector('hr'), r = hr.getBoundingClientRect()
      return { hr: `${Math.round(r.width)}x${Math.round(r.height)}`, bar: `${Math.round(c.getBoundingClientRect().width)}x${Math.round(c.getBoundingClientRect().height)}`, rows: new Set([...c.querySelectorAll('button')].map((b) => Math.round(b.getBoundingClientRect().top))).size }
    })
    see(`rule ${fix} + upright rule, toolbar`, t)
    expect(`rule ${fix}: upright divider stays 1px wide`, t.hr.startsWith('1x'), fix !== 'size')
  }
})

await probe('2. what stood between is gone', async ({ page, blank, see, expect }) => {
  const parts = {
    removed: '<hr><hr>', commentOnly: '<hr>\n  <!-- gone -->\n  <hr>', hidden: '<hr><div hidden>x</div><hr>',
    displayNone: '<hr><div style="display:none">x</div><hr>', firstHrHidden: '<hr hidden><hr>', single: '<hr>',
  }
  const today = { removed: 1, commentOnly: 1, hidden: 2, displayNone: 2, firstHrHidden: 0, single: 1 }
  for (const [where, style] of [['block', ''], ['grid', 'display:grid']]) {
    const room = {}
    for (const [name, inner] of Object.entries(parts)) {
      // inline-size:100% so that the grid's own fault does not hide the lines being counted
      await blank(`<style>hr{inline-size:100%}</style>${box(style, `<p id="a">A</p>${inner}<p id="b">B</p>`)}`)
      const got = await page.evaluate(lines)
      see(`${where} ${name}`, got)
      room[name] = got.room
      expect(`${where} ${name}: lines`, got.drawn, today[name])
    }
    expect(`${where}: a pair takes more room than one, by`, room.removed - room.single, 21)
  }
  // the items gone from the menu: two hr side by side. The room they add, and the second one's margins
  for (const [name, inner] of [['one hr', '<hr>'], ['two hr', '<hr><hr>']]) {
    await blank(`<insufferable-menu id="c" popover><button id="a">One</button>${inner}<button id="b">Four</button></insufferable-menu>`)
    await page.evaluate(open)
    const got = await page.evaluate(lines)
    see(`menu, ${name} side by side`, got)
    expect(`menu, ${name}: lines`, got.drawn, 1)
  }
  const item = (t, gone) => `<button${gone ? ' hidden' : ''}>${t}</button>`
  const menu = (a, b, c) => `<insufferable-menu id="c" popover>${item('One', a)}<hr>${item('Two', b)}${item('Three', b)}<hr>${item('Four', c)}</insufferable-menu>`
  for (const [name, args, want] of [['all shown', [], 2], ['middle hidden', [false, true], 2], ['first hidden', [true], 2], ['last hidden', [false, false, true], 2]]) {
    await blank(menu(...args))
    await page.evaluate(open)
    const got = await page.evaluate(() => [...document.querySelectorAll('#c > *')].filter((e) => e.getClientRects().length).map((e) => e.localName === 'hr' ? (parseFloat(getComputedStyle(e).borderTopWidth) ? '---' : 'none') : e.textContent).join(' '))
    see(`menu, ${name}`, got)
    expect(`menu, ${name}: lines`, got.split('---').length - 1, want)
  }
})

await probe('3. in a select', async ({ page, blank, see, expect, engine }) => {
  for (const size of ['', ' size="6"']) {
    const html = `<select${size}><option>One</option><hr><option>Two</option></select>`
    const read = () => page.evaluate(() => { const h = document.querySelector('select hr'), s = h && getComputedStyle(h), r = h?.getBoundingClientRect(); return h ? { top: `${s.borderTopWidth} ${s.borderTopStyle}`, margin: s.margin, box: `${Math.round(r.width)}x${Math.round(r.height)}` } : 'no hr' })
    const select = () => page.locator('select').screenshot()
    await blank(html)
    const [kit, kitShot] = [await read(), await select()]
    await blank(`<style>select hr{all:revert}</style>${html}`)
    const [reverted, revertedShot] = [await read(), await select()]
    await blank(html, { css: false })
    if (size) await (await blank(html), select()).then((png) => writeFileSync(`${shots}/select-${engine}.png`, png))
    see(`select${size}: kit / kit with the hr reverted / no stylesheet`, [kit, reverted, await read()])
    see(`select${size}: kit's hr rule changes the picture`, !kitShot.equals(revertedShot))
  }
})

await probe('4. no stylesheet, paper, forced colours', async ({ page, blank, see, expect, engine }) => {
  // pixels unlike the page's ground in a 9px-high strip around the line
  const ink = async () => {
    const r = await page.locator('hr').boundingBox()
    const png = (await page.screenshot({ clip: { x: 0, y: r.y - 4, width: 400, height: 9 } })).toString('base64')
    return page.evaluate(async (png) => {
      const i = new Image(); i.src = `data:image/png;base64,${png}`; await i.decode()
      const k = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')
      k.drawImage(i, 0, 0)
      const d = k.getImageData(0, 0, i.width, i.height).data
      let n = 0; for (let p = 0; p < d.length; p += 4) if (Math.abs(d[p] - d[0]) + Math.abs(d[p + 1] - d[1]) + Math.abs(d[p + 2] - d[2]) > 6) n++
      return n
    }, png)
  }
  const modes = [['no stylesheet', false, {}], ['kit', true, {}], ['kit, print media', true, { media: 'print' }], ['no stylesheet, print media', false, { media: 'print' }]]
  if (engine !== 'webkit') modes.push(['kit, forced colours', true, { forcedColors: 'active' }], ['no stylesheet, forced colours', false, { forcedColors: 'active' }])
  for (const [name, css, media] of modes) {
    await page.emulateMedia({ media: 'screen', forcedColors: 'none', ...media })
    await blank(`<div style="inline-size:400px">${two}</div>`, { css })
    const n = await ink()
    const s = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('hr')); return `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` })
    see(name, `${s}, ${n} inked pixels`)
    expect(`${name}: there is a line`, n >= 300, true)
  }
  await page.emulateMedia({ media: 'screen', forcedColors: 'none' })
  await blank('<p>A</p><hr style="visibility:hidden"><p>B</p>')
  expect('control: a hidden line inks nothing', await ink(), 0)
  if (engine === 'chromium') {
    for (const [name, html] of [['prose', two], ['menu', layouts.menu]]) {
      await blank(html); await page.evaluate(open)
      const c = await page.context().newCDPSession(page)
      const { nodes } = await c.send('Accessibility.getFullAXTree')
      await c.detach()
      const got = nodes.filter((n) => !n.ignored && /separator|splitter/i.test(n.role?.value)).map((n) => n.role.value)
      see(`tree, ${name}`, got)
      expect(`tree, ${name}: one separator`, got.length, 1)
    }
  }
})
