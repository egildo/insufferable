import { probe } from '../../probes/browser.mjs'
const path = '/specs/006-next-key/notes/recipes/explain-while-i-type-built.html'
const state = (page) => page.evaluate(() => ({
  focus: document.activeElement.id || document.activeElement.textContent.trim().slice(0, 24) || document.activeElement.tagName,
  details: document.querySelector('details').open,
  popover: document.querySelector('#batch').matches(':popover-open'),
  value: document.querySelector('#weight').value,
}))
// does the open popover overlap the field, with the field scrolled to the middle and to the top
const cover = (page) => page.evaluate(() => {
  const out = {}
  const w = document.querySelector('#weight'), p = document.querySelector('#batch')
  for (const block of ['start', 'center', 'end']) {
    w.scrollIntoView({ block })
    const a = w.getBoundingClientRect(), b = p.getBoundingClientRect()
    out[block] = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  }
  return out
})

for (const javaScriptEnabled of [true, false]) {
  await probe(`explain: keyboard and click, script ${javaScriptEnabled}`, async ({ page, base, see, expect, ax }) => {
    await page.goto(base + path)
    // keyboard: type, go forward to each aid, come back
    await page.focus('#weight')
    await page.keyboard.type('3.5')
    const forward = []
    for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); forward.push((await state(page)).focus) }
    see('Tab from weight', forward)
    await page.focus('summary'); await page.keyboard.press('Enter')
    await page.focus('[popovertarget]'); await page.keyboard.press('Enter')
    expect('both opened by keyboard', await state(page).then((s) => [s.details, s.popover]), [true, true])
    const back = []
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Shift+Tab'); back.push((await state(page)).focus); if (back.at(-1) === 'weight') break }
    see('Shift+Tab from the popover button', back)
    see('selection on return', await page.evaluate(() => { const w = document.querySelector('#weight'); return [w.selectionStart, w.selectionEnd] }))
    see('state after return', await state(page))
    await page.keyboard.type('9')
    see('value after one more key', (await state(page)).value)
    await page.keyboard.press('Escape')
    see('after Escape', await state(page))

    // click back into the field
    await page.click('[popovertarget]')
    expect('opened by click', (await state(page)).popover, true)
    const hit = await page.evaluate(() => { const w = document.querySelector('#weight'), r = w.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id })
    see('element on top at the field centre', hit)
    await page.click('#weight', { timeout: 3000 }).catch((e) => see('click failed', e.message.split('\n')[0]))
    expect('after click in field', await state(page).then((s) => [s.details, s.popover]), [true, false])

    // does it cover: open it afresh
    await page.evaluate(() => { document.querySelector('#batch').hidePopover(); scrollTo(0, 0) })
    see('boxes at 1280x720, unscrolled', await page.evaluate(() => { document.querySelector('#batch').showPopover(); return ['#weight', '#batch'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }) }))
    see('1280x720 covers field', await cover(page))
    for (const [width, height] of [[390, 700], [320, 256]]) {
      await page.setViewportSize({ width, height })
      see(`${width}x${height} covers field`, await cover(page))
    }
    see('popover box at 320x256', await page.locator('#batch').boundingBox())

    // over the pan limit, then Enter
    await page.keyboard.press('Escape')
    let sent = null
    await page.route('**/batches', (route) => { sent = route.request().postData(); route.fulfill({ body: 'ok', contentType: 'text/html' }) })
    await page.fill('#weight', '12')
    await page.focus('#weight'); await page.keyboard.press('Enter'); await page.waitForTimeout(600)
    see('Enter with 12 kg sends', sent)
  }, { javaScriptEnabled })
}

await probe('explain: descriptions, tree, type=button', async ({ page, base, see, expect, ax }) => {
  await page.goto(base + path)
  see('field tree', await ax('#weight'))
  see('button tree, closed', await ax('[popovertarget]'))
  await page.click('[popovertarget]')
  see('button tree, open', await ax('[popovertarget]'))
  see('popover tree', await ax('#batch'))
  await page.keyboard.press('Escape')
  // counter-case: describe by the closed details
  await page.evaluate(() => { document.querySelector('details').id = 'how'; document.querySelector('#weight').setAttribute('aria-describedby', 'how') })
  see('field tree, described by closed details', await ax('#weight'))

  // counter-case: without type=button
  await page.goto(base + path)
  let sent = false
  await page.route('**/batches', (route) => { sent = true; route.fulfill({ body: 'ok', contentType: 'text/html' }) })
  await page.click('[popovertarget]'); await page.waitForTimeout(600)
  expect('with type=button: sent, open', [sent, (await state(page)).popover], [false, true])
  await page.goto(base + path)
  await page.evaluate(() => document.querySelector('[popovertarget]').removeAttribute('type'))
  await page.click('[popovertarget]'); await page.waitForTimeout(600)
  see('without type=button: sent', sent)
})

await probe('explain: computed description', async ({ page, base, see, expect }) => {
  await page.goto(base + path)
  const cdp = await page.context().newCDPSession(page)
  const describe = async () => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    return nodes.find((n) => n.role?.value === 'textbox' && n.name?.value === 'Fruit, in kilos').description?.value ?? ''
  }
  expect('described by the sentence', await describe(), 'The pan takes 4 kg at most.')
  await page.evaluate(() => { document.querySelector('details').id = 'how'; document.querySelector('#weight').setAttribute('aria-describedby', 'how') })
  see('described by closed details', await describe())
  await page.evaluate(() => { document.querySelector('details p').id = 'inner'; document.querySelector('#weight').setAttribute('aria-describedby', 'inner') })
  see('described by the paragraph inside closed details', await describe())
}, { engines: ['chromium'] })

await probe('explain: 320x256, popover over a centred field', async ({ page, base, see }) => {
  await page.goto(base + path)
  await page.fill('#weight', '3.5')
  await page.evaluate(() => { document.querySelector('#weight').scrollIntoView({ block: 'center' }); document.querySelector('#batch').showPopover() })
  await page.screenshot({ path: process.env.SHOT + `/explain-${page.context().browser().browserType().name()}.png` })
}, { viewport: { width: 320, height: 256 } })

await probe('explain: tap', async ({ page, base, see }) => {
  await page.goto(base + path)
  await page.tap('summary'); await page.tap('[popovertarget]')
  see('opened by tap', await state(page))
  await page.tap('#weight', { timeout: 3000 }).catch((e) => see('tap failed', e.message.split('\n')[0]))
  see('after tap in field', await state(page))
}, { viewport: { width: 320, height: 640 }, hasTouch: true })
