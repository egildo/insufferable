// Three ways to build the record panel (a: aside always there; b: aside with hidden; c: dialog shown by show()), and the narrow-screen remedies.
// Run: node recipe-keep-this-beside-me-ways.mjs [keep|close|narrow|resize|reflow|role|switch]   (no argument runs all)
// The control that comes out the other way: b with a Close that names no next place ("b-lost") leaves the focus on the body.
import { probe } from './browser.mjs'

const only = process.argv[2]
const run = async (name, ...args) => { if (!only || only === name) await probe(...args) }

const names = ['Champion', 'Vranja', 'Meech', 'Smyrna', 'Portugal']
const rows = Array.from({ length: 25 }, (_, i) => `<li>Batch ${i + 1}, ${names[i % 5]} <button type="button" class="show" id="s${i + 1}" data-title="Batch ${i + 1}, ${names[i % 5]}" aria-controls="panel">Show<span hidden> batch ${i + 1}</span></button></li>`).join('')

const body = (way) => {
  const inner = `<h2 id="title" tabindex="-1">Batch 1, Champion</h2>${way === 'a' ? '' : way === 'c' ? '<button type="button" id="x" commandfor="panel" command="close">Close</button>' : '<button type="button" id="x">Close</button>'}<dl><dt>Picked</dt><dd>12 October</dd><dt>Weight</dt><dd>18 kg</dd></dl><label>Note <textarea id="note"></textarea></label>`
  const panel = way === 'c' ? `<dialog id="panel" aria-labelledby="title">${inner}</dialog>` : `<aside id="panel" aria-labelledby="title"${way === 'a' ? '' : ' hidden'}>${inner}</aside>`
  return `<meta name="viewport" content="width=device-width"><style>
    body{margin:1rem} .desk{display:grid;gap:1rem;align-items:start}
    #panel{position:static;margin:0;width:auto;max-width:none;box-sizing:border-box}
    #panel textarea{width:100%;box-sizing:border-box}
    @media (width>=48rem){.desk{grid-template-columns:1fr auto} #panel{width:20rem;position:sticky;top:0}}
    .above #panel{order:-1}
  </style><label>Find a batch <input id="q"></label><div class="desk"><ul id="list">${rows}</ul>${panel}</div>`
}

// The script of each way, as short as it goes.
const script = (way) => `
  const list = document.getElementById('list'), panel = document.getElementById('panel'), title = document.getElementById('title')
  let shown
  q.oninput = () => { for (const li of list.children) li.hidden = !li.textContent.toLowerCase().includes(q.value.toLowerCase()) }
  const mark = (b) => { for (const s of list.querySelectorAll('.show')) s.ariaExpanded = String(s === b) }
  const fill = (b) => { shown = b; title.textContent = b.dataset.title }
  ${way === 'a' ? `list.onclick = (e) => { const b = e.target.closest('.show'); if (b) fill(b) }` : ''}
  ${way.startsWith('b') ? `
  const shut = () => { const inside = panel.contains(document.activeElement); panel.hidden = true; mark(); if (inside && '${way}' !== 'b-lost') shown.focus() }
  list.onclick = (e) => { const b = e.target.closest('.show'); if (!b) return
    if (b === shown && !panel.hidden) return shut()
    fill(b); panel.hidden = false; mark(b) }
  x.onclick = shut` : ''}
  ${way === 'c' ? `
  list.onclick = (e) => { const b = e.target.closest('.show'); if (!b) return
    if (b === shown && panel.open) return panel.close()
    fill(b); panel.show(); mark(b) }
  panel.addEventListener('close', () => mark())` : ''}
`

const load = async (blank, page, way, extra = '') => {
  await blank(body(way))
  await page.addScriptTag({ content: script(way) + extra })
}
const at = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.tagName.toLowerCase() })
const shownNow = (page) => page.evaluate(() => panel.checkVisibility())
const press = async (page, how, id) => {
  if (how === 'key') { await page.focus(`#${id}`); await page.keyboard.press('Enter') } else await page.click(`#${id}`)
  await page.waitForTimeout(150)
}
const view = (page) => page.evaluate(() => {
  const seen = (id) => { const r = document.getElementById(id)?.getBoundingClientRect(); return !!r && r.height > 0 && r.bottom > 0 && r.top < innerHeight }
  return { scrollY: Math.round(scrollY), panel: seen('panel'), title: seen('title'), opener: seen('s3') }
})

await run('keep', 'keep: 1200, filter and note keep their words', async ({ page, blank, see, expect }) => {
  await page.setViewportSize({ width: 1200, height: 700 })
  for (const way of ['a', 'b', 'c']) {
    for (const how of ['key', 'pointer']) {
      await load(blank, page, way)
      await press(page, how, 's3')
      see(`${way} ${how}: focus after Show`, await at(page))
      await page.click('#q'); await page.keyboard.type('vran')
      await page.click('#note'); await page.keyboard.type('two bruised')
      await page.click('#q'); await page.keyboard.press('End'); await page.keyboard.type('ja')
      expect(`${way} ${how}: note and filter`, [await page.inputValue('#note'), await page.inputValue('#q'), await shownNow(page)], ['two bruised', 'vranja', true])
    }
  }
})

await run('close', 'close: from inside and from outside', async ({ page, blank, see, expect }) => {
  await page.setViewportSize({ width: 1200, height: 700 })
  const next = async () => { await page.keyboard.press('Tab'); return at(page) }
  for (const way of ['b', 'c', 'b-lost']) {
    for (const [name, from, act] of [
      ['Close by key, focus on Close', 'x', () => page.keyboard.press('Enter')],
      ['Close by pointer, focus was in note', 'note', () => page.click('#x')],
      ['Close run by script, focus in note', 'note', () => page.evaluate(() => x.click())],
      ['outside toggle by pointer, focus in note', 'note', () => page.click('#s3')],
      ['outside toggle run by script, focus in note', 'note', () => page.evaluate(() => s3.click())],
      ['outside toggle run by script, focus in filter', 'q', () => page.evaluate(() => s3.click())],
      ['outside toggle by key', null, () => press(page, 'key', 's3')],
      ['Escape in note', 'note', () => page.keyboard.press('Escape')],
    ]) {
      for (const opened of ['key', 'pointer']) {
        await load(blank, page, way)
        await press(page, opened, 's3')
        if (from) await page.focus(`#${from}`)
        await act(); await page.waitForTimeout(150)
        const focus = await at(page)
        see(`${way} · opened by ${opened} · ${name}`, `shown=${await shownNow(page)} focus=${focus} next Tab=${await next()}`)
        if (way === 'b-lost' && name === 'Close by key, focus on Close') expect('control: a Close with no next place leaves the body', focus, 'body')
      }
    }
  }
})

await run('switch', 'switch: a second row while the panel is open, then Close', async ({ page, blank, see }) => {
  await page.setViewportSize({ width: 1200, height: 700 })
  for (const way of ['b', 'c']) {
    await load(blank, page, way)
    await press(page, 'key', 's3'); await press(page, 'key', 's7')
    const title = await page.textContent('#title'), after = await at(page)
    await press(page, 'key', 'x')
    see(way, `title=${title} focus after second Show=${after} | after Close focus=${await at(page)}`)
  }
  // At a wide window, a row far down: is the panel in view?
  for (const way of ['a', 'b', 'c']) {
    await load(blank, page, way)
    await page.evaluate(() => s25.scrollIntoView({ block: 'center' }))
    await press(page, 'pointer', 's25')
    see(`${way}: Show on batch 25 at 1200`, { ...(await view(page)), focus: await at(page) })
  }
})

const remedies = {
  none: '',
  link: `for (const b of list.querySelectorAll('.show')) { const a = document.createElement('a'); a.href = '#panel'; a.className = 'show'; a.id = b.id; a.dataset.title = b.dataset.title; a.textContent = 'Show'; b.replaceWith(a) }`,
  heading: `list.addEventListener('click', (e) => { if (e.target.closest('.show') && panel.checkVisibility()) title.focus() })`,
  scroll: `list.addEventListener('click', (e) => { if (e.target.closest('.show') && panel.checkVisibility()) panel.scrollIntoView({ block: 'nearest' }) })`,
  above: `document.querySelector('.desk').classList.add('above')`,
}

await run('narrow', 'narrow: 390 by 700, Show on the third and the twentieth batch', async ({ page, blank, see, expect }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  const look = (id) => page.evaluate((id) => {
    const seen = (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight }
    const a = document.activeElement
    return `scrollY=${Math.round(scrollY)} panel=${seen(panel)} pressed-row=${seen(document.getElementById(id))} focus=${a === document.body ? 'body' : a.id}`
  }, id)
  for (const [way, remedy] of ([['a', 'none'], ['b', 'none'], ['c', 'none'], ['c-no-tabindex', 'none'], ['a', 'link'], ['b', 'link'], ['b', 'heading'], ['b', 'scroll'], ['b', 'above'], ['c', 'above']]).filter((r) => !process.argv[3] || process.argv[3].split(',').includes(r.join('+')))) {
    for (const id of ['s3', 's20']) {
      for (const how of ['key', 'pointer']) {
        await load(blank, page, way.slice(0, 1), remedies[remedy])
        if (way === 'c-no-tabindex') await page.evaluate(() => title.removeAttribute('tabindex'))
        await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id)
        const before = await look(id)
        await press(page, how, id); await page.waitForTimeout(300)
        const after = await look(id)
        let back
        if (remedy === 'link') { await page.goBack(); await page.waitForTimeout(400); back = `browser Back: ${await look(id)}` }
        if (way !== 'a') {
          // The person scrolls to the panel and presses Close.
          await page.evaluate(() => panel.scrollIntoView({ block: 'nearest' }))
          await press(page, how, 'x'); await page.waitForTimeout(300)
          back = `${back ? back + ' | ' : ''}Close: ${await look(id)}`
        }
        if (way === 'b' && remedy === 'none' && id === 's3') expect('the fault: the panel opens out of view', after.includes('panel=false'), true)
        see(`${way}+${remedy} ${id} ${how}`, `before ${before} | Show: ${after} | ${back ?? 'no closed state'}`)
      }
    }
  }
})

await run('resize', 'resize: 1200 to 390 and back while typing in the note', async ({ page, blank, see, expect }) => {
  const state = () => page.evaluate(() => { const r = note.getBoundingClientRect(); return { focus: document.activeElement.id, value: note.value, caret: note.selectionStart, inView: r.bottom > 0 && r.top < innerHeight, shown: panel.checkVisibility() } })
  for (const way of ['a', 'b', 'c']) {
    await page.setViewportSize({ width: 1200, height: 700 })
    await load(blank, page, way)
    await press(page, 'pointer', 's3')
    await page.click('#note'); await page.keyboard.type('two bruised'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft')
    await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(400)
    const narrow = await state()
    await page.keyboard.type('X'); await page.waitForTimeout(400)
    const typed = await state()
    await page.setViewportSize({ width: 1200, height: 700 }); await page.waitForTimeout(400)
    see(way, { narrow, typed, wide: await state() })
    const wide = await state()
    expect(`${way}: focus, word, caret after both changes`, [wide.focus, wide.value, wide.caret], ['note', 'two bruXised', 8])
  }
})

await run('reflow', 'reflow: 320 by 256', async ({ page, blank, see, expect }) => {
  await page.setViewportSize({ width: 320, height: 256 })
  for (const way of ['a', 'b', 'c']) {
    await load(blank, page, way)
    await press(page, 'key', 's3')
    await page.focus('#note'); await page.keyboard.type('hard')
    expect(`${way}: sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    see(`${way}: note`, await page.evaluate(() => { const r = note.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), whole: r.top >= 0 && r.bottom <= innerHeight, panelScrolls: panel.scrollHeight > panel.clientHeight + 1 } }))
  }
})

await run('role', 'role: what each way exposes', async ({ page, blank, see, ax }) => {
  await page.setViewportSize({ width: 1200, height: 700 })
  for (const way of ['a', 'b', 'c']) {
    await load(blank, page, way)
    await press(page, 'key', 's3')
    see(way, (await ax('#panel')).split('\n')[0])
    see(`${way}: Show button`, (await ax('#s3')).split('\n')[0])
  }
})
