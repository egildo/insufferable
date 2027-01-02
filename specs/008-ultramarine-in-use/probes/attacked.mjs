// What four checkers broke in the ten refinements before they were finished, one probe to each. Each fails on the ten as
// they were first built.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/attacked.mjs [number…]
import { probe } from '../../006-next-key/probes/browser.mjs'

const only = process.argv.slice(2).map(Number)
const attacked = async (n, title, steps, options) => { if (!only.length || only.includes(n)) await probe(`${n} ${title}`, steps, options) }
const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const box = (page, selector) => page.locator(selector).first().boundingBox()

await attacked(1, 'no sign is lost to the stand-in font', async ({ blank, page, expect }) => {
  await blank('<p>a</p>'); await page.evaluate(() => document.fonts.ready)
  const differs = () => page.evaluate(() => {
    const list = [[0xa0, 0x24f], [0x2b0, 0x2ff], [0x370, 0x3ff], [0x400, 0x45f], [0x1e00, 0x1eff], [0x2010, 0x2027], [0x2030, 0x205e], [0x20a0, 0x20bf], [0x2100, 0x214f], [0x2190, 0x21ff], [0x2200, 0x226f]].flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, n) => String.fromCodePoint(a + n)))
    const wide = (family) => { const all = list.map((sign) => { const e = document.createElement('span'); e.textContent = sign; e.style.fontFamily = family; return document.body.appendChild(e) }); const w = all.map((e) => e.getBoundingClientRect().width); for (const e of all) e.remove(); return w }
    const out = []
    for (const [house, rest] of [['sans', 'Archivo, system-ui, sans-serif'], ['serif', "'IBM Plex Serif', ui-serif, serif"]]) { const a = wide(`var(--ins-font-family-${house})`), b = wide(rest); list.forEach((sign, n) => { if (Math.abs(a[n] - b[n]) > 0.5) out.push(`${house} ${sign}`) }) }
    return out
  })
  await differs(); await page.evaluate(() => document.fonts.ready)
  expect('every sign is as wide as without it', await differs(), [])
  // Ink and not width: a font cut down for some document has the letter and its width, and draws nothing.
  const ink = (words, family, weight = 400) => page.evaluate(async ([words, family, weight]) => {
    const list = family.replace('$sans', getComputedStyle(document.documentElement).getPropertyValue('--ins-font-family-sans'))
    await document.fonts.load(`${weight} 40px ${list}`, words.join(''))
    const c = Object.assign(document.createElement('canvas'), { width: 400, height: 80 }).getContext('2d', { willReadFrequently: true })
    return words.map((word) => { c.clearRect(0, 0, 400, 80); c.font = `${weight} 40px ${list}`; c.fillText(word, 4, 52); return c.getImageData(0, 0, 400, 80).data.reduce((n, v, k) => k % 4 === 3 ? n + v : n, 0) / 255 })
  }, [words, family, weight])
  const claimed = await page.evaluate(() => {
    const face = [...document.styleSheets].flatMap((s) => [...s.cssRules]).find((r) => r instanceof CSSFontFaceRule && /Archivo Stand-in/.test(r.cssText))
    return /unicode-range:\s*([^;}]+)/i.exec(face.cssText)[1].split(',').map((r) => r.trim().slice(2).split('-').map((c) => Number.parseInt(c, 16))).flatMap(([a, b = a]) => Array.from({ length: b - a + 1 }, (_, n) => a + n)).filter((c) => ![0x20, 0xa0, 0xad].includes(c)).map((c) => String.fromCodePoint(c))
  })
  const drawn = await ink(claimed, "'Archivo Stand-in'")
  expect('and the stand-in draws each letter it claims', claimed.filter((_, n) => drawn[n] < 5), [])
  const apart = ['čaž', 'řeč', 'forêt', 'żółć', 'ő', 'ångström'].map((word) => word.normalize('NFD'))
  const [now, without] = [await ink(apart, '$sans'), await ink(apart, 'Archivo, system-ui, sans-serif')]
  expect('a letter with its accent written apart is drawn', apart.filter((_, n) => now[n] < 0.7 * without[n]), [])
  const bold = [await ink(apart, '$sans', 700), await ink(apart.map((word) => word.normalize('NFC')), '$sans', 700)]
  expect('and is as heavy as the word around it', apart.filter((_, n) => bold[0][n] < 0.95 * bold[1][n]), [])
})

await attacked(2, 'a field is never hidden under a head of two or three lines', async ({ blank, page, expect }) => {
  const tabs = '<insufferable-tabs><button type="button" aria-controls="a">Properties</button><button type="button" aria-controls="b">Styles</button></insufferable-tabs>'
  const heads = { one: '<h2>Styles</h2>', two: `${tabs}<button class="plain">Close</button>`, three: `<h2>Styles of the document</h2><small>3 rules</small>${tabs}<button class="plain">Close</button>` }
  for (const [lines, head] of Object.entries(heads)) {
    await blank(`${script('tabs')}<aside class="pane" style="inline-size:233px;block-size:600px"><header>${head}</header><div id="a">${Array.from({ length: 30 }, (_, n) => `<label>Field ${n} <input></label>`).join('')}<h3 id="t">Target</h3>${'<p>more</p>'.repeat(20)}</div><div id="b">b</div></aside>`)
    await page.waitForTimeout(200)
    await page.locator('input').last().focus()
    let under = 0
    for (let n = 0; n < 26; n++) {
      await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(15)
      under = Math.max(under, await page.evaluate(() => { const e = document.activeElement; return e.matches('input') ? document.querySelector('header').getBoundingClientRect().bottom - e.getBoundingClientRect().top + 4 : 0 }))
    }
    await page.evaluate(() => { document.querySelector('.pane').scrollTop = 9999; document.querySelector('#t').scrollIntoView() })
    const target = await page.evaluate(() => document.querySelector('header').getBoundingClientRect().bottom - document.querySelector('#t').getBoundingClientRect().top)
    expect(`${lines}, ${Math.round((await box(page, 'header')).height)} px: nothing of a field or its ring, nor of a link's target, is under it`, [Math.max(0, Math.round(under)), Math.max(0, Math.round(target))], [0, 0])
  }
})

await attacked(3, 'the head of a pane or a dialog inside a pane goes under the outer head', async ({ blank, page, expect }) => {
  await blank(`<main class="pane" style="block-size:400px;inline-size:400px"><header><h1>Outer</h1><button class="plain" id="x">Close</button></header><section class="pane" style="block-size:200px;flex:none"><header><h2>Inner</h2></header>${'<p>more</p>'.repeat(9)}</section><dialog open style="position:static;flex:none"><header><h2>Open</h2></header><p>text</p></dialog>${'<p>more</p>'.repeat(20)}</main>`)
  for (const inner of ['section.pane > header', 'dialog > header']) {
    await page.evaluate((s) => { const m = document.querySelector('main'); m.scrollTop = 0; m.scrollTop = document.querySelector(s).getBoundingClientRect().top - m.getBoundingClientRect().top - 8 }, inner)
    expect(`over ${inner} the outer button can be pressed`, await page.evaluate(() => { const r = document.querySelector('#x').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id }), 'x')
  }
  await blank(`<div style="display:flex"><main class="pane" style="flex:1"><p>text</p><div class="toasts" role="status"><div class="toast"><p>Quince paste saved to the shared book.</p></div></div></main><aside class="pane" style="inline-size:322px;block-size:98vh">side</aside></div>`)
  expect('a toast in one pane stands over the next', await page.evaluate(() => { const r = document.querySelector('.toast').getBoundingClientRect(); return [0.05, 0.5, 0.95].every((n) => document.elementFromPoint(r.x + r.width * n, r.y + r.height / 2)?.closest('.toast')) }), true)
  for (const [outer, open] of [['main class="pane"', ''], ['dialog id="d" style="inline-size:95vw;block-size:95vh;max-inline-size:none;max-block-size:none"', "document.querySelector('#d').showModal()"]]) {
    await blank(`<${outer}><div style="display:flex"><section class="pane" style="flex:1"><p>text</p><div class="toasts" role="status"><div class="toast"><p>Quince paste saved to the shared book.</p></div></div></section><section class="pane" style="inline-size:322px;block-size:98vh"><header><h2>Side</h2></header>side</section></div></${outer.split(' ')[0]}>`)
    if (open) await page.evaluate(open)
    await page.waitForTimeout(400)
    expect(`and so in panes inside a ${outer.split(' ')[0]}`, await page.evaluate(() => { const r = document.querySelector('.toast').getBoundingClientRect(); return [0.05, 0.5, 0.95].every((n) => document.elementFromPoint(r.x + r.width * n, r.y + r.height / 2)?.closest('.toast')) }), true)
  }
  await blank(`<aside class="pane" id="later" style="--ins-pane-gap:0px;block-size:200px"><p style="margin:0">before</p><header><h2>Later</h2></header><p>text</p></aside>`)
  expect('a head after something else does not lie over it', await page.evaluate(() => document.querySelector('#later > header').getBoundingClientRect().top >= document.querySelector('#later > p').getBoundingClientRect().bottom), true)
})

await attacked(4, 'a question keeps its words, wherever it stands', async ({ blank, page, expect }) => {
  const answers = '<label><input type="radio" name="d"> Collection</label> <label><input type="radio" name="d"> Courier</label>'
  await blank(`${script('table')}<div style="display:flex;gap:12px;inline-size:300px"><fieldset id="row"><legend>Delivery</legend>${answers}</fieldset><p style="margin:0">The courier comes on Tuesdays and Fridays, between nine and noon, and rings twice.</p></div>
    <fieldset id="p"><legend>Cook</legend><p><label><input type="radio" name="c"> Bake</label></p><p><label><input type="radio" name="c"> Stew</label></p></fieldset>
    <fieldset id="clear"><legend>Size</legend>${answers}<input type="button" value="Clear"></fieldset>
    <div style="display:grid;inline-size:300px" id="grid"><fieldset><legend>Plan</legend><insufferable-table><table><tbody><tr><th scope="row"><label><input type="radio" name="pl"> Household</label></th><td><code>${'a'.repeat(40)}</code></td></tr></tbody></table></insufferable-table></fieldset></div>
    <div style="inline-size:180px"><fieldset id="long"><legend>Variety</legend><label>Kind <select><option>A very long option that would not fit in any narrow pane</option></select></label><label>Name <input size="60"></label></fieldset></div>`)
  expect('in a row with text its answers fit', await page.locator('#row').evaluate((e) => e.scrollWidth <= e.clientWidth), true)
  expect('its name stands by its answers in paragraphs', await page.evaluate(() => Math.round(document.querySelector('#p > p label').getBoundingClientRect().top - document.querySelector('#p > legend').getBoundingClientRect().bottom) < 10), true)
  expect('a button makes no field of it', await page.locator('#clear').evaluate((e) => getComputedStyle(e).borderTopWidth), '0px')
  await page.locator('#grid').evaluate((e) => { e.style.display = 'block' })
  expect('a table in it scrolls in its own box', Math.round((await box(page, '#grid > fieldset')).width), 300)
  expect('a group of long fields keeps to a narrow place', Math.round((await box(page, '#long')).width) <= 180, true)
})

await attacked(5, 'in a right-to-left tree a cut code keeps its start', async ({ blank, page, expect }) => {
  await blank(`${script('tree')}<div dir="rtl" style="inline-size:240px"><insufferable-tree aria-label="t"><ul><li aria-selected="false"><span><span>שם ארוך מאוד של פריט ברשימה</span> <code>.first-title</code></span></li></ul></insufferable-tree></div>`)
  await page.waitForSelector('[role=treeitem]')
  expect('it is cut, and its first two characters are in sight', await page.locator('li code').evaluate((e) => { const b = e.getBoundingClientRect(), r = document.createRange(); r.setStart(e.firstChild, 0); r.setEnd(e.firstChild, 2); const f = r.getBoundingClientRect(); return [e.scrollWidth > e.clientWidth, f.left >= b.left - 1 && f.right <= b.right + 1] }), [true, true])
  expect('the dots are at its end, and it stands at the end of the row', await page.locator('li code').evaluate((e) => [getComputedStyle(e).direction, Math.round(e.getBoundingClientRect().left - e.parentElement.getBoundingClientRect().left) <= 14]), ['ltr', true])
})

await attacked(6, 'rows that arrive late make no jump under the splitter', async ({ blank, page, expect }) => {
  await page.setViewportSize({ width: 1200, height: 700 })
  await blank(`${script('shell', 'splitter')}<insufferable-shell style="block-size:600px"><main class="pane">main</main><insufferable-splitter aria-controls="s" aria-label="w" aria-valuenow="30"></insufferable-splitter><aside class="pane" id="s"><p>nothing chosen</p></aside></insufferable-shell>`)
  await page.waitForSelector('insufferable-splitter[role=separator]')
  await page.evaluate(() => { document.querySelector('#s').innerHTML = '<fieldset class="properties"><div class="property"><label for="w">width</label><input id="w"></div></fieldset>' })
  const before = (await box(page, '#s')).width
  await page.locator('insufferable-splitter').focus(); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100)
  const step = (await box(page, '#s')).width - before
  expect('one key moves it one step', step > 4 && step < 16, true)
  // A key that moves the pane says so, also where the new value is the one that was written.
  await page.setViewportSize({ width: 1300, height: 700 })
  await blank(`${script('shell', 'splitter')}<insufferable-shell style="block-size:600px"><main class="pane">main</main><insufferable-splitter aria-controls="s" aria-label="w" aria-valuenow="85"></insufferable-splitter><aside class="pane" id="s"><p>nothing chosen</p></aside></insufferable-shell>`)
  await page.waitForSelector('insufferable-splitter[role=separator]')
  await page.evaluate(() => {
    document.querySelector('#s').innerHTML = '<fieldset class="properties"><div class="property"><label for="w">width</label><input id="w"></div></fieldset>'
    window.heard = []
    for (const name of ['input', 'change']) document.querySelector('insufferable-splitter').addEventListener(name, () => window.heard.push(name))
  })
  const [wide, grip] = [(await box(page, '#s')).width, page.locator('insufferable-splitter')]
  await grip.focus(); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(100)
  expect('a key that moves the pane is heard', [(await box(page, '#s')).width !== wide, await page.evaluate(() => window.heard)], [true, ['input', 'change']])
  await page.setViewportSize({ width: 2000, height: 700 })
  const walk = async (title, outer, pane) => {
    await blank(`${script('shell', 'splitter')}<style>${outer}</style><div id="o"><insufferable-shell style="block-size:400px;inline-size:1300px">${pane}<insufferable-splitter aria-controls="s" aria-label="w" aria-valuenow="50"></insufferable-splitter><main class="pane">main</main></insufferable-shell></div>`)
    const grip = page.locator('insufferable-splitter'); await page.waitForSelector('insufferable-splitter[role=separator]'); await grip.focus()
    const values = []
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'Enter', 'Enter']) { await page.keyboard.press(key); values.push(await grip.getAttribute('aria-valuenow')) }
    expect(title, values, ['55', '60', '55', '0', '55'])
  }
  const side = '<aside class="pane" id="s">side</aside>'
  await walk('keys at the ordinary size', '', side)
  await walk('keys on a page drawn larger', '#o { zoom: 1.5 }', side)
  await walk('keys on a page drawn smaller', '#o { transform: scale(0.8) }', side)
  await walk('keys while the width still moves', '#s { transition: inline-size 0.3s }', side)
  await walk("keys on a pane of the app's own", '', '<div id="s" style="min-inline-size:200px;max-inline-size:600px;padding:16px;border:1px solid">own</div>')
})
