// The specimen "Tell me what happened": regions changed per event, focus, what is left after 30 s, bursts, the dialog, no script, paper, 320 by 256.
// The counting is of changes in the document, not of speech. node <this file>
import { probe } from './browser.mjs'
const at = (base) => `${base}/specs/006-next-key/recipes/tell-me-what-happened.html`

// Every live region whose content changed since the last read. Hidden, aria-live="off" and inert (under a modal) ones are left out, and empty ones, which have nothing to say.
const watch = () => {
  const live = '[role=status],[role=alert],[role=log],[aria-live]'
  const hit = new Set()
  const take = (el) => {
    const r = el?.closest(live)
    const modal = document.querySelector('dialog:modal')
    if (r && r.textContent.trim() && r.getAttribute('aria-live') !== 'off' && r.checkVisibility() && (!modal || modal.contains(r))) hit.add(r)
  }
  // Additions and new text only: that is what aria-relevant announces by default.
  const seen = (records) => records.filter((m) => m.type === 'characterData' || m.addedNodes.length).forEach((m) => {
    take(m.target.nodeType === 1 ? m.target : m.target.parentElement)
    m.addedNodes.forEach((n) => { if (n.nodeType === 1) [n, ...n.querySelectorAll(live)].filter((e) => e.matches(live)).forEach(take) })
  })
  const observer = new MutationObserver(seen)
  observer.observe(document.body, { subtree: true, childList: true, characterData: true })
  window.changed = () => { seen(observer.takeRecords()); const out = [...hit].map((r) => r.id || (r.classList.contains('toasts') ? 'toasts' : r.getAttribute('role'))); hit.clear(); return out }
}
const active = (page) => page.evaluate(() => { const a = document.activeElement; if (a === document.body) return 'body'; const name = a.getAttribute('aria-label') || (a.tagName === 'INPUT' ? a.closest('label')?.textContent.trim() : a.textContent.trim()); return `${a.tagName.toLowerCase()} ${name}` })
const press = async (page, selector) => { await page.focus(selector); await page.keyboard.press('Enter') }
const open = async (page, base) => { await page.clock.install({ time: new Date('2026-12-26T10:00:00') }); await page.goto(at(base)); await page.evaluate(watch) }
const changed = (page) => page.evaluate(() => changed())

await probe('one region per event, and the focus', async ({ page, base, see, expect }) => {
  await open(page, base)
  const event = async (what, act, regions, focus) => {
    await act()
    expect(`${what}: live regions changed`, await changed(page), regions)
    if (focus !== null) expect(`${what}: focus`, await active(page), focus)
  }
  await event('saved', () => press(page, '#note button'), ['note-said'], 'button Save the batch')
  await page.check('#refuse'); await changed(page)
  await event('refused', () => press(page, '#note button'), ['refusal'], 'button Save the batch')
  await event('refused again, same words, by Try again', () => press(page, '#refusal button'), ['refusal'], 'button Try again')
  await page.uncheck('#refuse'); await changed(page)
  await event('Try again, saved', () => press(page, '#refusal button'), ['note-said'], 'button Save the batch')
  await event('price saved, before a removal', () => press(page, '#batches [data-name="Quince paste"] [type=submit]'), ['status'], 'button Save price')
  await event('removed', () => press(page, '#batches [data-do=remove]'), ['toasts'], 'button Remove Quince jelly')
  await event('restored', () => press(page, '#removed button'), ['toasts'], 'button Remove Quince paste')
  await event('price saved', () => press(page, '#batches [data-name="Quince jelly"] [type=submit]'), ['status'], 'button Save price')
  await event('price changed, field not touched', () => press(page, '[data-mira="Quince jelly"]'), [], 'button Mira changes the price of Quince jelly')
  expect('the untouched field took the value', await page.inputValue('#batches [data-name="Quince jelly"] input'), '6.50')
  const paste = '#batches [data-name="Quince paste"] input'
  await event('price changed while typing', async () => { await page.fill(paste, '8.50'); await page.focus(paste); await page.evaluate(() => priceChanged('Quince paste', '9.00')) }, ['alert'], 'input Price of Quince paste, €')
  expect('what was typed is still in the field', await page.inputValue(paste), '8.50')
  await event('Take theirs', () => press(page, '[role=alert] button >> nth=0'), [], 'input Price of Quince paste, €')
  expect('the typed value can still be read', (await page.textContent('#history')).includes('You had typed 8.50'), true)
  await page.fill(paste, '9.20')
  await event('price changed, typed and left the field', () => press(page, '[data-mira="Quince paste"]'), ['alert'], 'button Mira changes the price of Quince paste')
  await event('Keep mine', () => press(page, '[role=alert] button >> nth=1'), [], 'input Price of Quince paste, €')
  await press(page, '[commandfor=edit][command=show-modal]')
  await changed(page)
  see('focus on opening the dialog', await active(page))
  await event('recount of the batch in the dialog', () => press(page, '#same-batch'), ['dialog-news'], 'button Mira recounts this batch')
  await event('recount of another batch, dialog open', () => press(page, '#other-batch'), [], 'button Mira recounts the jelly')
  await event('Seen', () => press(page, '#dialog-news button'), [], 'input Jars')
  await press(page, '#edit footer button')
  await changed(page)
  await page.focus('#print'); await page.keyboard.press('Enter'); await changed(page)
  const ticks = []
  for (let i = 0; i < 12; i++) { await page.clock.runFor(500); ticks.push((await changed(page)).join('+')) }
  expect('12 labels: regions changed at each tick', [...new Set(ticks)], ['progress'])
  expect('print: focus', await active(page), 'button Print 12 labels')
  expect('the last sentence', await page.textContent('#progress'), '11 of 12 printed. Label 7 did not print.')

  // controls: each must come out otherwise
  await page.evaluate(() => { document.querySelector('#history').setAttribute('role', 'log') }); await changed(page)
  await press(page, '#note button')
  expect('control: history made role="log", a save changes two', (await changed(page)).sort(), ['history', 'note-said'])
  await page.evaluate(() => { document.querySelector('#history').removeAttribute('role'); document.querySelector('#run-log').removeAttribute('aria-live') }); await changed(page)
  await press(page, '#print'); await changed(page); await page.clock.runFor(500)
  expect('control: print log left live, a label changes two', (await changed(page)).sort(), ['progress', 'run-log'])
})

await probe('after 30 seconds', async ({ page, base, see, expect }) => {
  await open(page, base)
  await press(page, '#note button')
  await press(page, '#batches [data-do=remove]')
  await page.check('#refuse'); await press(page, '#note button')
  await page.fill('#batches [data-name="Quince jelly"] input', '6.20'); await page.evaluate(() => priceChanged('Quince jelly', '6.50'))
  await press(page, '#print')
  // control: a fact whose only copy is a toast
  await page.evaluate(() => echo('The jelly has gone mouldy.'))
  await page.clock.runFor(30_000)
  const left = await page.evaluate(() => ({ toasts: document.querySelectorAll('.toast').length, alerts: [...document.querySelectorAll('[role=alert]')].map((e) => e.firstElementChild.textContent), progress: progress.textContent, text: document.body.innerText }))
  expect('toasts left', left.toasts, 0)
  expect('callouts left', left.alerts.length, 2)
  see('callouts', left.alerts)
  see('status sentence', left.progress)
  for (const fact of ['Saved Membrillo, 7.50', 'Membrillo\t', 'Quince paste, removed at', 'Restore Quince paste', 'Label 7 did not print']) {
    const found = fact === 'Membrillo\t' ? await page.locator('#batches [data-name=Membrillo]').count() === 1 : left.text.includes(fact)
    expect(`still readable: ${fact.trim()}`, found, true)
  }
  expect('control: the fact only a toast held is gone', left.text.includes('mouldy'), false)
})

await probe('bursts', async ({ page, base, see, expect }) => {
  await open(page, base)
  await press(page, '#note button'); await page.clock.runFor(300); await page.fill('#note [name=batch]', 'Marmalade'); await press(page, '#note button')
  expect('two saves in a second: the line holds the last', await page.textContent('#note-said'), 'Saved Marmalade.')
  expect('both are in the list', await page.locator('#batches > li').count(), 4)
  await page.clock.runFor(7000)
  await page.check('#refuse'); await press(page, '#note button')
  const first = await page.locator('#refusal p').elementHandle()
  await press(page, '#note button')
  expect('two refusals: one callout', await page.locator('#refusal').count(), 1)
  expect('two refusals: the first paragraph is still on the page', await first.evaluate((p) => p.isConnected), false)
  expect('two refusals: both in the history', (await page.textContent('#history')).split('was not saved').length - 1, 2)
  await page.uncheck('#refuse')
  await press(page, '#batches [data-do=remove]'); await press(page, '#note button')
  expect('save right after a removal: the toast', await page.locator('.toast').allTextContents(), ['Quince paste is now under Removed batches.'])
  expect('save right after a removal: the line', await page.textContent('#note-said'), 'Saved Marmalade.')
  expect('the way back is still there', await page.locator('#removed button').count(), 1)
  expect('the refusal is gone', await page.locator('#refusal').count(), 0)
})

await probe('the dialog', async ({ page, base, expect }) => {
  await page.goto(at(base))
  await page.click('[command=show-modal]')
  await page.click('#same-batch')
  // the same message in the outer region, as the control
  await page.evaluate(() => document.querySelector('.toasts').insertAdjacentHTML('beforeend', '<div class="toast"><p>Outside</p><button type="button" onclick="window.outer=1">Seen</button></div>'))
  await page.waitForTimeout(500)
  const box = await page.locator('.toast button').boundingBox()
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  expect('control: outer button takes no click', await page.evaluate(() => window.outer ?? 0), 0)
  expect('control: outer button takes no focus', await page.evaluate(() => { const b = document.querySelector('.toast button'); b.focus(); return document.activeElement === b }), false)
  expect('the dialog is still open', await page.evaluate(() => document.querySelector('#edit').open), true)
  expect('inner button takes focus', await page.evaluate(() => { const b = document.querySelector('#dialog-news button'); b.focus(); return document.activeElement === b }), true)
  await page.click('#dialog-news button')
  expect('inner button takes the click', await page.locator('#dialog-news button').count(), 0)
})

await probe('scripts off', async ({ page, base, see, expect }) => {
  await page.goto(at(base))
  expect('batches readable', await page.locator('#batches > li').count(), 2)
  expect('history readable', await page.locator('#history li').count(), 1)
  expect('nothing claims a save, a removal or a print', await page.evaluate(() => [document.querySelector('.toasts').textContent, progress.textContent, document.querySelector('#removed').textContent]), ['', '', ''])
  await page.click('#print'); await page.click('[data-do=remove] >> nth=0')
  expect('Print and Remove do nothing', await page.locator('#batches > li').count(), 2)
  await page.click('#note button')
  await page.waitForURL('**?batch=*')
  expect('Save reloads the page and shows no new batch and no claim', await page.locator('#batches > li').count(), 2)
  await page.click('[command=show-modal]')
  see('the dialog opens by command', await page.evaluate(() => document.querySelector('#edit').open))
}, { javaScriptEnabled: false })

await probe('paper', async ({ page, base, blank, see, expect }) => {
  await open(page, base)
  await press(page, '#print'); await page.clock.runFor(8000)
  await press(page, '#batches [data-do=remove]')
  await page.check('#refuse'); await press(page, '#note button')
  await page.emulateMedia({ media: 'print' })
  const paper = await page.evaluate(() => { const shown = (s) => !!document.querySelector(s)?.checkVisibility(); const box = document.querySelector('#run-log'); return { toast: shown('.toast'), refusal: shown('#refusal'), tryAgain: shown('#refusal button'), progress: progress.textContent, history: shown('#history'), logClipped: box.scrollHeight - box.clientHeight > 1 } })
  see('the specimen on paper', paper)
  expect('toast does not print (the page hides it)', paper.toast, false)
  expect('log prints whole (the page unclips it)', paper.logClipped, false)
  await blank('<div class="toasts" role="status"><div class="toast"><p>Saved.</p></div></div>')
  await page.emulateMedia({ media: 'print' })
  expect('control: with the kit alone, a toast is on paper', await page.locator('.toast').isVisible(), true)
})

await probe('320 by 256', async ({ page, base, see, expect }) => {
  await open(page, base)
  const whole = () => page.evaluate(() => [...document.querySelectorAll('.toast, [role=alert], #progress, #history li, #removed li')].filter((e) => e.textContent).map((e) => { if (!e.closest('.toasts')) e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5 }).every(Boolean))
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth)
  await press(page, '#batches [data-do=remove]')
  expect('one toast and the page: every message whole', await whole(), true)
  await page.check('#refuse'); await press(page, '#note button')
  await page.fill('#batches [data-name="Quince jelly"] input', '6.20'); await page.evaluate(() => priceChanged('Quince jelly', '6.50'))
  expect('callouts too', await whole(), true)
  see('page width', await wide())
  await page.uncheck('#refuse'); await page.clock.runFor(7000)
  const three = () => page.evaluate(() => { for (let i = 0; i < 3; i++) echo('Quince paste is now under Removed batches.') })
  await three()
  const tops = await page.locator('.toast').evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().top)))
  see('tops of three toasts at once', tops)
  see('all three whole', tops.every((t) => t >= 0))
  see('share of the window they cover', await page.evaluate(() => Math.round(100 * (innerHeight - document.querySelector('.toasts').getBoundingClientRect().top) / innerHeight) + '%'))
  await three()
  expect('limit: six toasts at once, the oldest is off the top', await page.locator('.toast').first().evaluate((e) => e.getBoundingClientRect().top < 0), true)
}, { viewport: { width: 320, height: 256 } })
