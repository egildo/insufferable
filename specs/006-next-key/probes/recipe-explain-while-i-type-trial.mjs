// The specimen, with script off: what stays in view when the person goes back to the field. Then layers and Escape, on pages of its own.
import { probe } from './browser.mjs'

const spec = '/specs/006-next-key/recipes/explain-while-i-type.html'
const state = (page) => page.evaluate(() => ({ value: weight.value, sel: [weight.selectionStart, weight.selectionEnd], focus: document.activeElement.id || document.activeElement.localName, details: how.open, popover: batch.matches(':popover-open') }))
const load = async (page, base) => { await page.goto(base + spec); await page.click('#weight'); await page.keyboard.type('2') }

await probe('pointer, no script', async ({ page, base, see, expect }) => {
  await load(page, base)
  await page.click('#how summary'); await page.click('#weight', { position: { x: 100, y: 8 } }); await page.keyboard.type('5')
  expect('CONTROL after a click back, the next key is added', (await state(page)).value, '25')
  expect('details, after a click back in the field, is open', (await state(page)).details, true)
  see('field', await state(page))
  await page.click('#what'); expect('popover opened', (await state(page)).popover, true)
  see('popover covers the field', await page.evaluate(() => { const a = batch.getBoundingClientRect(), b = weight.getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top }))
  await page.click('#weight')
  expect('the other way: popover, after a click back in the field, is open', (await state(page)).popover, false)
}, { javaScriptEnabled: false })

await probe('keyboard, no script', async ({ page, base, engine, see, expect }) => {
  const tab = (back) => page.keyboard.press(`${back ? 'Shift+' : ''}${engine === 'webkit' ? 'Alt+' : ''}Tab`)
  await load(page, base)
  await tab(); see('first Tab from the field', (await state(page)).focus)
  await page.keyboard.press('Enter'); await tab(true)
  const back = await state(page)
  expect('back in the field by keyboard: focus, details open, what is selected', [back.focus, back.details, back.sel], ['weight', true, [0, 1]])
  await page.keyboard.type('5'); expect('the next key replaces it', (await state(page)).value, '5')
  await page.focus('#what'); await page.keyboard.press('Enter'); await tab(true); await tab(true)
  see('two Shift+Tab from the popover button', await state(page))
  expect('popover, with the focus gone back by keyboard, is still open', (await state(page)).popover, true)
  await page.keyboard.press('Escape'); expect('Escape closes it', (await state(page)).popover, false)
  see('focus after that Escape', (await state(page)).focus)
  await page.focus('#weight'); await page.keyboard.press('End'); await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  expect('Enter in the field submits', new URL(page.url()).searchParams.has('weight'), true)
}, { javaScriptEnabled: false })

await probe('tap, 320 by 256 (400% of 1280 by 1024)', async ({ page, base, see, expect }) => {
  await page.goto(base + spec)
  await page.tap('#how summary'); await page.tap('#weight')
  expect('details open after a tap in the field', (await state(page)).details, true)
  await page.tap('#what'); expect('popover opened by tap', (await state(page)).popover, true)
  see('popover box, field box', await page.evaluate(() => [batch, weight].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) })))
  await page.touchscreen.tap(5, 5); expect('a tap outside closes it', (await state(page)).popover, false)
}, { javaScriptEnabled: false, hasTouch: true, viewport: { width: 320, height: 256 } })

await probe('a button in a form with no type', async ({ page, blank, expect }) => {
  for (const how of ['popovertarget="p"', 'commandfor="p" command="toggle-popover"']) {
    await blank(`<form action="blank.html"><input name="a"><button id="b" ${how}>Help</button></form><div popover id="p">words</div>`, { css: false })
    await page.click('#b'); await page.waitForTimeout(300)
    expect(`${how}: [submitted, popover open]`, [page.url().includes('?'), await page.$eval('#p', (p) => p.matches(':popover-open'))], [how.startsWith('popovertarget'), false])
  }
})

// One Escape, one layer: the dialog is opened by a real click and the button reached by a real Tab, so the browser has seen the person act.
await probe('Escape in a modal dialog', async ({ page, blank, engine, see, expect }) => {
  const tab = () => page.keyboard.press(`${engine === 'webkit' ? 'Alt+' : ''}Tab`)
  const read = () => page.evaluate(() => [d.open, n.matches(':popover-open')])
  const set = (kind) => blank(`<button id="o" commandfor="d" command="show-modal">Edit</button><dialog id="d" aria-label="Edit"><button id="first">First</button><button id="b" popovertarget="n">Help</button><div id="n" popover="${kind}">words</div></dialog>`, { css: false })
  const script = async (what) => { await page.evaluate(what); await page.waitForTimeout(100) }
  for (const kind of ['auto', 'hint', 'manual', 'bogus']) {
    for (const by of ['person', 'script']) {
      await set(kind)
      if (by === 'person') { await page.click('#o'); await tab(); see('focus', await page.evaluate(() => document.activeElement.id)); await page.keyboard.press('Enter') }
      else await script(() => { d.showModal(); n.showPopover() })
      const before = await read(); await page.keyboard.press('Escape'); await page.waitForTimeout(150); const one = await read()
      await page.keyboard.press('Escape'); await page.waitForTimeout(150)
      const layered = kind === 'auto' || kind === 'hint'
      expect(`popover="${kind}" opened by ${by}; [dialog, popover] before, after one Escape, after two`, [before, one, await read()], layered ? [[true, true], [true, false], [false, false]] : [[true, true], [false, true], [false, true]])
    }
  }
})

// The tooltip as Chromium shows it itself, reached by a person and reached by script.
await probe('interestfor hint in a modal dialog', async ({ page, blank, expect }) => {
  for (const by of ['person', 'script']) {
    await blank(`<button id="o" commandfor="d" command="show-modal">Edit</button><dialog id="d" aria-label="Edit"><button id="first">First</button><button id="b" interestfor="n">Icon</button><div id="n" popover="hint">words</div></dialog>`, { css: false })
    if (by === 'person') { await page.click('#o'); await page.keyboard.press('Tab') } else { await page.evaluate(() => d.showModal()); await page.focus('#b') }
    await page.waitForTimeout(1200)
    const read = () => page.evaluate(() => [d.open, n.matches(':popover-open')])
    const before = await read(); await page.keyboard.press('Escape'); await page.waitForTimeout(200)
    expect(`by ${by}: before, after one Escape`, [before, await read()], [[true, true], [false, false]])
  }
}, { engines: ['chromium'] })

// The kit's tooltip: by keyboard and by tap, with its script and without.
await probe('the tooltip, script or none, key or tap', async ({ page, blank, base, engine, expect }) => {
  const html = `<main style="padding:4rem"><button id="before">Before</button> <button id="t" type="button" aria-label="Clear" interestfor="h">x</button><insufferable-tooltip id="h" popover="hint">Clear the weight</insufferable-tooltip></main>`
  const shown = (p) => p.evaluate(() => h.checkVisibility({ visibilityProperty: true }))
  for (const javaScriptEnabled of [true, false]) {
    await blank(html + (javaScriptEnabled ? '<script type="module" src="/dist/components/tooltip.js"></script>' : ''))
    const context = await page.context().browser().newContext({ javaScriptEnabled, hasTouch: true, viewport: { width: 390, height: 700 } })
    const p = await context.newPage(); await p.goto(`${base}/blank.html`)
    if (javaScriptEnabled) await p.waitForFunction(() => customElements.get('insufferable-tooltip'))
    await p.focus('#before'); await p.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await p.waitForTimeout(1200)
    expect(`script ${javaScriptEnabled}, by key: shown`, await shown(p), javaScriptEnabled || engine === 'chromium')
    await p.goto(`${base}/blank.html`); if (javaScriptEnabled) await p.waitForFunction(() => customElements.get('insufferable-tooltip'))
    await p.tap('#t'); await p.waitForTimeout(1200)
    expect(`script ${javaScriptEnabled}, by tap: shown`, await shown(p), false)
    await context.close()
  }
})

// The kit's tooltip in a dialog, reached by the keyboard: what one Escape closes.
await probe("the kit's tooltip in a dialog", async ({ page, blank, engine, expect }) => {
  await blank(`<dialog id="d" aria-label="Edit"><button>First</button><button id="b" interestfor="t">Icon</button><insufferable-tooltip id="t" popover="hint">Words</insufferable-tooltip></dialog><script type="module" src="/dist/components/tooltip.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-tooltip'))
  await page.evaluate(() => d.showModal()); await page.keyboard.press('Shift'); await page.focus('#b'); await page.waitForTimeout(1200)
  const read = () => page.evaluate(() => [d.open, t.matches(':popover-open')])
  expect('[dialog, hint] open', await read(), [true, true])
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  expect('after one Escape: Chromium closes both, the others the hint alone', await read(), [engine !== 'chromium', false])
})

// Where the popover opens, with the field and then the button at three heights of the window. Judged only where the button is wholly in view, since she has just pressed it.
await probe('the open popover and the field', async ({ page, base, see, expect }) => {
  const heights = async () => {
    const out = []
    for (const id of ['weight', 'what']) for (const block of ['start', 'center', 'end']) {
      out.push(await page.evaluate(async ([id, block]) => {
        batch.hidePopover(); document.getElementById(id).scrollIntoView({ block }); what.focus({ preventScroll: true }); what.click()
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))) // Chromium places it by the new scroll at the next frame
        const box = (e) => e.getBoundingClientRect(), b = box(batch), a = box(weight), w = box(what)
        if (w.top < 0 || w.bottom > innerHeight) return 'button out of view'
        if (!batch.matches(':popover-open')) return 'not open'
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) return 'hides the field'
        return b.top < 0 || b.bottom > innerHeight || b.right > innerWidth ? 'cut off' : 'clear'
      }, [id, block]))
    }
    return out
  }
  const older = []
  for (const [width, height] of [[1280, 720], [390, 700], [320, 256]]) {
    await page.setViewportSize({ width, height })
    // What a browser without anchor positioning keeps of the rule: `inset: auto; margin: 0`.
    await page.goto(base + spec); await page.addStyleTag({ content: 'main { padding-block: 60vh } #batch { position-area: none !important; position-try-fallbacks: none !important }' })
    const cut = await heights(); see(`${width} by ${height}, without anchor positioning`, cut); older.push(...cut)
    for (const placed of [true, false]) {
      await page.goto(base + spec); await page.addStyleTag({ content: 'main { padding-block: 60vh }' })
      if (!placed) await page.evaluate(() => document.querySelector('style').remove())
      const got = await heights()
      see(`${width} by ${height}, ${placed ? 'placed' : 'unplaced'}`, got)
      if (placed) expect('placed: hidden field or cut-off words', got.filter((x) => !['clear', 'button out of view'].includes(x)), [])
      else if (width < 1280) expect('the other way: unplaced, it hides the field', got.includes('hides the field'), true)
    }
  }
  expect('without anchor positioning: it opens, and somewhere hides the field or is cut off', [older.includes('not open'), older.some((x) => ['hides the field', 'cut off'].includes(x))], [false, true])
})

await probe('where the placing ends: a long definition, the button at the foot of the window', async ({ page, base, expect }) => {
  await page.goto(base + spec)
  for (const [times, want] of [[1, false], [5, true]]) {
    const hides = await page.evaluate((times) => {
      batch.hidePopover(); batch.textContent = 'A batch is what goes into the pan at one time. '.repeat(times)
      document.querySelector('main').style.paddingBlock = '60vh'; what.scrollIntoView({ block: 'end' }); what.click()
      const a = weight.getBoundingClientRect(), b = batch.getBoundingClientRect()
      return batch.matches(':popover-open') && a.top < b.bottom && a.bottom > b.top && a.left < b.right && a.right > b.left
    }, times)
    expect(`${times} sentence(s): hides the field`, hides, want)
  }
}, { viewport: { width: 390, height: 700 } })

await probe('Tab from the field in WebKit', async ({ page, base, expect }) => {
  for (const [key, want] of [['Tab', false], ['Alt+Tab', true]]) {
    await page.goto(base + spec); await page.focus('#weight')
    const stops = []
    for (let i = 0; i < 2; i++) { await page.keyboard.press(key); stops.push(await page.evaluate(() => document.activeElement.id || document.activeElement.localName)) }
    expect(`${key}: [summary, popover button] reached`, [stops.includes('summary'), stops.includes('what')], [true, want])
  }
}, { engines: ['webkit'] })

await probe('what a closed details gives aria-describedby', async ({ page, base, expect }) => {
  await page.goto(base + spec)
  const cdp = await page.context().newCDPSession(page)
  for (const [id, want] of [['room', 'The pan takes 4 kg at most.'], ['how', 'How to weigh the fruit'], ['inner', '']]) {
    await page.evaluate((id) => { how.querySelector('p').id = 'inner'; weight.setAttribute('aria-describedby', id) }, id)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    expect(`described by ${id}`, nodes.find((n) => n.role?.value === 'textbox').description?.value ?? '', want)
  }
}, { engines: ['chromium'] })
