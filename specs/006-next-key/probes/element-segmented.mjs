// The segmented control with long words, a hidden question, forced colours, and a form around it.
// ONLY=words,control,name,forced,form picks; SHOTS=<folder> saves pictures. German and Finnish are unchecked by a translator.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const only = (process.env.ONLY ?? 'words,control,name,forced,form').split(',')
const shots = process.env.SHOTS

// Overrides, one at a time. `anywhere` is the refused one: it is here so the control is seen to fail.
const L = 'fieldset.segmented > label'
const candidates = {
  nothing: '',
  hyphens: `${L} { hyphens: auto }`,
  'break-word': `${L} { min-inline-size: 0; overflow-wrap: break-word }`,
  both: `${L} { min-inline-size: 0; overflow-wrap: break-word; hyphens: auto }`,
  // break-word cannot act inside a flex label: its words are a flex item no override can reach. As a block it can.
  'break-word, block label': `${L} { display: block; align-content: center; min-inline-size: 0; overflow-wrap: break-word }`,
  'block, both': `${L} { display: block; align-content: center; min-inline-size: 0; overflow-wrap: break-word; hyphens: auto }`,
  wrap: `fieldset.segmented { flex-wrap: wrap }`,
  'wrap, rows filled': `fieldset.segmented { flex-wrap: wrap } ${L} { flex: 1 0 auto; justify-content: center }`,
  anywhere: `${L} { min-inline-size: 0; overflow-wrap: anywhere }`,
}

// What a segment shows: its lines of text as drawn, cut at the group's clip.
const read = () => {
  window.read = (group) => {
    const clip = group.getBoundingClientRect()
    return [...group.querySelectorAll(':scope > label')].map((label) => {
      const text = [...label.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim())
      const lines = []; let hidden = 0, spill = 0
      const own = label.getBoundingClientRect()
      for (let i = 0; i < text.length; i++) {
        if (!text.textContent[i].trim()) continue
        const range = document.createRange(); range.setStart(text, i); range.setEnd(text, i + 1)
        // the last box: at a hyphenation Chromium also gives the character one for the hyphen on the line above
        const r = [...range.getClientRects()].filter((c) => c.width).at(-1); if (!r) continue
        if (r.right > clip.right + 0.5 || r.left < clip.left - 0.5) { hidden++; continue }
        if (r.right > own.right + 0.5 || r.left < own.left - 0.5) spill++
        const line = lines.find((l) => Math.abs(l.top - r.top) < 4) ?? lines[lines.push({ top: r.top, s: '' }) - 1]
        line.s += text.textContent[i]
      }
      const b = label.getBoundingClientRect()
      return { shown: lines.sort((a, z) => a.top - z.top).map((l) => l.s).join('/'), hidden, spill, size: `${Math.round(b.width)}x${Math.round(b.height)}`, past: Math.max(0, Math.round(b.right - clip.right), Math.round(clip.left - b.left)) }
    })
  }
}

const sets = {
  de: ['de', 'ltr', ['Tagesansicht', 'Wochenansicht', 'Monatsansicht']],
  fi: ['fi', 'ltr', ['Päivänäkymä', 'Viikkonäkymä', 'Kuukausinäkymä']],
  'de, rtl': ['de', 'rtl', ['Tagesansicht', 'Wochenansicht', 'Monatsansicht']],
  'no lang': ['', 'ltr', ['Tagesansicht', 'Wochenansicht', 'Monatsansicht']],
  'pig, five': ['en', 'ltr', ['Names', 'Lines', 'CSV', 'Refs', 'Ids']],
}
// A side pane less its margins: at its smallest (233px) and at rest (322px).
const pig = [['pane at its smallest, 207', 'inline-size:207px'], ['pane at rest, 296', 'inline-size:296px']]
const group = ([lang, dir, words], cls = 'segmented') => `<fieldset class="${cls}" lang="${lang}" dir="${dir}"><legend>Ansicht</legend>${words.map((w, i) => `<label><input type="radio" name="v" ${i ? '' : 'checked'}> ${cls === 'choices' ? `<span>${w}</span>` : w}</label>`).join('')}</fieldset>`

if (only.includes('words')) await probe('long words at 320 px and in a 240 px pane', async ({ page, blank, engine, see, expect, ax }) => {
  for (const [name, set] of Object.entries(sets)) for (const [where, style] of name === 'pig, five' ? pig : [['page 320', ''], ['pane 240', 'inline-size:240px']]) for (const [how, css] of [...Object.entries(candidates).filter(([k]) => k !== 'anywhere'), ['choices', '']]) {
    await blank(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style><div style="${style}">${group(set, how === 'choices' ? 'choices' : 'segmented')}</div>`)
    await page.evaluate(read)
    if (how === 'choices') { see(`${name}, ${where}, choices`, await page.$eval('fieldset', (f) => ({ box: `${Math.round(f.getBoundingClientRect().width)}x${Math.round(f.getBoundingClientRect().height)}`, past: Math.max(0, f.scrollWidth - f.clientWidth), pageScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }))); continue }
    const got = await page.$eval('fieldset', (f) => window.read(f))
    see(`${name}, ${where}, ${how}`, got.map((g) => `${g.shown}${g.hidden ? ` (-${g.hidden})` : ''}${g.spill ? ` (${g.spill} over its edge)` : ''} ${g.size}${g.past ? ` past ${g.past}` : ''}`).join(' | '))
    if (shots && name !== 'pig, five') await page.locator('fieldset').screenshot({ path: `${shots}/words-${engine}-${name.replace(/\W+/g, '-')}-${where.slice(-3)}-${how}.png` })
    if (name === 'pig, five' && how === 'nothing') expect(`five short words, ${where}: the last is clipped`, got[4].past > 0, where.endsWith('207'))
    if (name === 'de' && where === 'page 320' && how === 'nothing') {
      expect('the third segment is clipped', got[2].past > 0, true)
      see('tree', await ax('fieldset'))
      // the visible part of the third segment takes a press; the arrows reach it
      const third = page.locator('label').nth(2), b = await third.boundingBox()
      await page.mouse.click(b.x + 10, b.y + b.height / 2)
      expect('a press on the visible part chooses it', await third.locator('input').isChecked(), true)
      await page.locator('input').nth(0).check(); await page.locator('input').nth(0).focus()
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
      expect('two arrows reach it', await third.locator('input').isChecked(), true)
    }
  }
}, { viewport: { width: 320, height: 640 } })

if (only.includes('control')) await probe('control: the state table of dev/segmented.html at 320 px', async ({ page, base, see, expect }) => {
  const measure = async (css) => {
    await page.goto(`${base}/dev/segmented.html`)
    if (css) await page.addStyleTag({ content: css })
    await page.evaluate(read)
    return page.evaluate(() => ({ table: [...document.querySelectorAll('#states fieldset')].map((f) => window.read(f).map((g) => `${g.shown} ${g.size}${g.past ? ` past ${g.past}` : ''}`).join(' | ')), rest: [...document.querySelectorAll('fieldset.segmented:not(#states *)')].map((f) => window.read(f).map((g) => `${g.shown}${g.hidden ? ` (-${g.hidden})` : ''} ${g.size}`).join(' | ')), scroll: document.documentElement.scrollWidth }))
  }
  const before = await measure('')
  see('as shipped', before.table)
  for (const [how, css] of Object.entries(candidates).slice(1)) {
    const after = await measure(css)
    const same = JSON.stringify(after.table) === JSON.stringify(before.table)
    // `anywhere` must break the control somewhere, or the control proves nothing; filled rows widen the table's groups
    if (how === 'anywhere') expect(`${how}: table unchanged`, same, false)
    else expect(`${how}: table unchanged`, same, how !== 'wrap, rows filled')
    if (!same) see(`${how}: table`, after.table)
    see(`${how}: groups outside the table that moved`, after.rest.map((r, i) => r === before.rest[i] ? null : `${i}: ${before.rest[i]}  ->  ${r}`).filter(Boolean))
    see(`${how}: page scrollWidth`, `${before.scroll} -> ${after.scroll}`)
  }
}, { viewport: { width: 320, height: 640 } })

if (only.includes('name')) await probe('a visible name: span, aria-labelledby and legend', async ({ page, blank, see, expect, ax, engine }) => {
  for (const [how, legend, attr] of [['as the document says', '<legend>View</legend>', 'aria-labelledby="n"'], ['legend says something else', '<legend>Layout</legend>', 'aria-labelledby="n"'], ['attribute forgotten', '<legend>View</legend>', '']]) {
    await blank(`<span id="n">View</span> <fieldset class="segmented" ${attr}>${legend}<label><input type="radio" name="v" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset>`)
    see(`${how}: snapshot`, await ax('body'))
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page), { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see(`${how}: every node saying the words`, nodes.filter((n) => !n.ignored && /View|Layout/.test(n.name?.value ?? '')).map((n) => `${n.role.value} "${n.name.value}"`))
    }
  }
  await page.click('#n')
  expect('a click on the visible words does nothing', await page.evaluate(() => document.activeElement.tagName), 'BODY')
})

if (only.includes('forced')) {
  const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
  const chosen = 'fieldset.segmented > label:has(> input:checked)'
  const edge = `${chosen} { outline: 2px solid currentColor; outline-offset: -4px }`
  const forced = {
    'as shipped': '',
    'ring rule only': ring,
    underline: `${ring} @media (forced-colors: active) { ${chosen} { text-decoration: underline 3px } }`,
    'inside edge, after the ring rule': `${ring} @media (forced-colors: active) { ${edge} }`,
    'inside edge, in the components layer': `${ring} @layer ins.components { @media (forced-colors: active) { ${edge} } }`,
  }
  const pictures = {}
  await probe('forced colours', async ({ page, blank, engine, see, expect }) => {
    const diff = (a, b) => page.evaluate(async (two) => {
      const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
      let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 200) n++
      return n
    }, [a.toString('base64'), b.toString('base64')])
    const rows = []
    for (const [how, css] of Object.entries(forced)) {
      const got = {}, row = [how]
      for (const state of ['rest', 'focused', 'group disabled']) {
        await blank(`<style>${css} * { transition: none !important } body { padding: 12px }</style><fieldset class="segmented" ${state === 'group disabled' ? 'disabled' : ''}><legend>View</legend><label><input id="a" type="radio" name="v"> List</label><label><input type="radio" name="v"> Grid</label><label><input type="radio" name="v"> Map</label></fieldset>`)
        const r = await page.locator('fieldset').boundingBox(), clip = { x: r.x - 6, y: r.y - 6, width: r.width + 12, height: r.height + 12 }
        const seg = await page.locator('label').first().boundingBox()
        const none = await page.screenshot({ clip: seg })
        await page.evaluate(() => { a.checked = true })
        got[`${state}: chosen`] = await diff(none, await page.screenshot({ clip: seg }))
        const atRest = await page.screenshot({ clip })
        if (state === 'focused') { await page.evaluate(() => a.focus({ focusVisible: true })); got['ring'] = await diff(atRest, await page.screenshot({ clip })) }
        row.push((await page.screenshot({ clip })).toString('base64'))
      }
      see(how, got); rows.push(row)
      const told = got['rest: chosen'] > 0
      expect(`${how}: the chosen segment differs`, told, how === 'underline' || how === 'inside edge, after the ring rule')
    }
    if (shots) {
      await page.emulateMedia({ forcedColors: 'none' })
      await blank(`<body style="background:#888"><table style="border-spacing:8px;background:#888;color:#000"><tr><th></th><th>rest</th><th>focused</th><th>disabled</th>${rows.map(([how, ...pics]) => `<tr><th style="text-align:start">${how}</th>${pics.map((p) => `<td><img src="data:image/png;base64,${p}">`).join('')}`).join('')}</table>`, { css: false })
      await page.locator('table').screenshot({ path: `${shots}/forced-${engine}.png` })
    }
  }, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport: { width: 900, height: 620 } })
}

if (only.includes('form')) await probe('a form around it', async ({ page, base, blank, engine, see, expect }) => {
  const radios = (checked) => `<label><input type="radio" name="view" value="list" ${checked}> List</label><label><input type="radio" name="view" value="grid"> Grid</label>`
  const html = (inner, script = '') => `<button id="before">before</button><form action="/dev/segmented.html"><fieldset class="segmented"><legend>View</legend>${inner}</fieldset><button id="after">Send</button> <button type="reset" id="r">Reset</button></form>${script}`
  const state = () => page.evaluate(() => [...document.querySelectorAll('input')].map((i) => +i.checked).join(''))
  const sent = () => page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString())
  const built = `<script>document.querySelector('fieldset').insertAdjacentHTML('beforeend', '${radios('')}'); document.querySelector('input[value=grid]').checked = true</script>`
  for (const [how, inner, script] of [['checked in the markup', radios('checked'), ''], ['added and set by script', '', built], ['nothing chosen', radios(''), '']]) {
    await blank(html(inner, script))
    see(`${how}: at start, sends`, [await state(), await sent()])
    const stops = async (from, key) => { await page.focus(from); await page.keyboard.press(key); return page.evaluate(() => document.activeElement.value || document.activeElement.id) }
    see(`${how}: Tab from before, Shift+Tab from Send`, [await stops('#before', 'Tab'), await stops('#after', 'Shift+Tab')])
    see(`${how}: after those, chosen`, await state())
    await page.click('text=Grid'); await page.click('#r')
    expect(`${how}: chose Grid, then Reset`, await state(), how === 'checked in the markup' ? '10' : '00')
    await page.click('text=List'); await page.click('#after'); await page.waitForURL(/segmented/); 
    see(`${how}: submitted`, page.url().replace(base, ''))
    await page.goBack(); await page.waitForTimeout(300)
    see(`${how}: chose List, sent, Back`, await state())
  }
})
