// How often can a page refuse Escape? One variable at a time.
// Playwright's evaluate(), isVisible() and boundingBox() grant user activation, so NOTHING of theirs runs from the opening key to the last press:
// the page records each cancel (with its cancelable) and, at each keyup, whether the dialog is still open. It is read once, at the end.
import { probe } from './browser.mjs'

const html = (extra = '') => `<button id="t" autofocus commandfor="a" command="show-modal">Edit</button>
<dialog id="a" aria-label="Edit"><input id="f" autofocus><button id="b" type="button">A button</button>
<button id="x" type="button" commandfor="a" command="close">Close</button><div id="pp" popover>pop</div><button type="button" popovertarget="pp">popover</button></dialog>
<dialog id="q" aria-label="Discard?"><button id="keep" autofocus commandfor="q" command="close">Keep writing</button></dialog>
<script>
  window.log = []; let c = '-'
  a.addEventListener('cancel', (e) => { c = e.cancelable; e.preventDefault(); ${extra} })
  addEventListener('keyup', (e) => { if (e.key === 'Escape') { log.push([c, a.open]); c = '-' } }, true)
</script>`

await probe('Escape, refused how often', async ({ page, blank, see, expect, engine }) => {
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(120) }
  const run = async (name, between, { n = 4, extra = '', before } = {}) => {
    await blank(html(extra)); await page.waitForTimeout(150)
    if (before) await before()
    await key('Enter')                       // opens from the autofocused trigger
    for (let i = 0; i < n; i++) { if (i) await between(); await key('Escape') }
    const log = await page.evaluate(() => window.log)
    see(`${name}  [cancelable, open after]`, log.map(([c, o]) => `${c}/${o ? 'open' : 'CLOSED'}`).join('  '))
    return log
  }
  const held = (log) => log.filter(([, open]) => open).length

  await blank(html()); await page.evaluate(() => a.showModal())
  const box = await page.locator('#b').boundingBox(), point = [box.x + 5, box.y + 5]
  const nothing = await run('nothing between', async () => {})
  const typed = await run('a letter between', () => key('x'))
  await run('a click on a button in the dialog between', async () => { await page.mouse.click(...point) })
  await run('a six second pause between', () => page.waitForTimeout(6000), { n: 3 })
  await run('popover opened and closed by pointer between', async () => { await key('Tab'); await key('Tab'); await key('Tab'); await key('Enter'); await key('Enter') })
  await run('CONTROL an evaluate() between, no input', () => page.evaluate(() => 1))
  // Close by the button (no close request) five times first, then refuse.
  const banked = await run('after five open-and-close by button, a letter between', () => key('x'), { n: 7, before: async () => {
    for (let i = 0; i < 5; i++) { await key('Enter'); await key('x'); await key('Tab'); await key('Tab'); await key('Enter') }
  } })
  // The refusal opens a question; the person answers it with Enter.
  const asked = await run('cancel opens a question, Enter on Keep writing between', () => key('Enter'), { n: 7, extra: 'q.showModal()' })
  const askedEsc = await run('cancel opens a question, Escape answers it (every other row is the question)', async () => {}, { n: 6, extra: 'q.showModal()' })

  // Closing and reopening: two refusals, the third closes, Enter reopens from the trigger, again.
  await run('closed by the third, reopened by Enter, again', (() => { let i = 0; return async () => { if (++i === 3) await key('Enter') } })(), { n: 6 })
  // A handler that lets the first opening's Escape through, then refuses.
  await blank(html()); await page.waitForTimeout(150)
  await page.evaluate(() => { let first = true; const real = Event.prototype.preventDefault; a.addEventListener('cancel', (e) => { e.preventDefault = first ? () => {} : real.bind(e) }, true) ; window.go = () => { first = false } })
  await key('Enter'); await key('Escape'); await page.evaluate(() => go()); await key('Enter'); await key('Escape'); await key('Escape'); await key('Escape')
  see('first opening let through, second refused  [cancelable, open after]', (await page.evaluate(() => log)).map(([c, o]) => `${c}/${o ? 'open' : 'CLOSED'}`).join('  '))
  expect('nothing between: one Escape is held, the second closes', nothing.map(([, o]) => o), [true, false, false, false])
  expect('a letter between: two held, the third closes', typed.map(([, o]) => o), [true, true, false, false])
  expect('a question answered by Enter: every Escape held', asked.filter(([, o]) => !o).length, 0)
  see('held, nothing / letter / banked / asked', [held(nothing), held(typed), held(banked), held(asked)])
  see('closedBy in this engine', await page.evaluate(() => 'closedBy' in HTMLDialogElement.prototype))

})
