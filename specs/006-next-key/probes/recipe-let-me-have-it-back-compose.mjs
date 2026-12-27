// The composition for words that really would be lost: closedby="none", a Close that sends request-close, a question on cancel.
// Traced by keyboard; the page reports by console.log so that nothing is evaluated between key presses.
import { probe } from './browser.mjs'

const html = ({ attrs = 'closedby="none"', keydown = '' } = {}) => `<button id="t" autofocus commandfor="a" command="show-modal">Edit</button>
<dialog id="a" aria-label="Edit" ${attrs}><input id="f" autofocus>
<select id="s"><option>one</option><option>two</option></select>
<button id="pb" type="button" popovertarget="pp">more</button><div id="pp" popover><button type="button">in popover</button></div>
<button id="x" type="button" commandfor="a" command="request-close">Close</button></dialog>
<dialog id="q" role="alertdialog" aria-label="Discard these words?"><form method="dialog"><button id="keep" value="keep" autofocus>Keep writing</button><button id="discard" value="discard">Discard</button></form></dialog>
<script>
  const at = () => document.activeElement === document.body ? 'body' : '#' + document.activeElement.id
  const say = (w) => console.log(w + ' | dialog ' + (a.open ? 'open' : 'closed') + ', question ' + (q.open ? 'open' : 'closed') + ', focus ' + at() + ', words "' + f.value + '"')
  a.addEventListener('cancel', (e) => { e.preventDefault(); q.returnValue = ''; if (!q.open) q.showModal() })
  q.addEventListener('close', () => { if (q.returnValue === 'discard') { f.value = ''; a.close() } })
  addEventListener('keyup', (e) => say('after ' + e.key))
  ${keydown}
</script>`

await probe('closedby=none, request-close, a question', async ({ page, blank, see, expect, engine }) => {
  let said = []
  page.on('console', (m) => said.push(m.text()))
  const wait = (ms = 150) => page.waitForTimeout(ms)
  const key = async (k) => { await page.keyboard.press(k === 'Tab' && engine === 'webkit' ? 'Alt+Tab' : k); await wait() }
  const last = () => said.at(-1)?.replace(/^after [^|]+\| /, '')
  const open = async (options) => { await blank(html(options)); await wait(); await key('Enter'); await page.keyboard.type('quince'); said = [] }
  const toClose = async () => { await key('Tab'); await key('Tab'); await key('Tab') }

  see('closedBy in this engine', await page.evaluate(() => 'closedBy' in HTMLDialogElement.prototype))
  await open(); await toClose(); see('focus on', last())
  await key('Enter'); see('Close', last())
  await key('Enter'); see('Keep writing', last()); expect('Keep writing: words stay, focus back on Close', last(), 'dialog open, question closed, focus #x, words "quince"')
  await key('Enter'); await key('Tab'); await key('Enter'); see('Close, Discard', last())
  expect('Discard closes both', /dialog closed, question closed/.test(last()), true)

  await open(); await toClose(); await key('Enter'); await key('Escape'); see('Escape inside the question', last())
  expect('Escape in the question keeps writing', last(), 'dialog open, question closed, focus #x, words "quince"')
  for (let i = 0; i < 4; i++) { await key('Enter'); await key('Escape') }
  see('Close then Escape, four more times', last())

  // Held Enter on Close: n key-downs, one release.
  for (const n of [1, 2, 3, 4]) {
    await open(); await toClose()
    for (let i = 0; i < n; i++) { await page.keyboard.down('Enter'); await wait() }
    await page.keyboard.up('Enter'); await wait()
    see(`Enter held, ${n} key-down(s)`, last())
  }

  // Escape in a dialog that ignores it, and three ways to give the key something to do.
  const listeners = {
    'no listener': '',
    'every Escape asks': `a.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); a.requestClose() } })`,
    'without preventDefault': `a.addEventListener('keydown', (e) => { if (e.key === 'Escape') a.requestClose() })`,
    'asks unless a popover or picker is open': `a.addEventListener('keydown', (e) => { if (e.key !== 'Escape' || a.querySelector(':popover-open, select:open')) return; e.preventDefault(); a.requestClose() })`,
  }
  for (const [name, keydown] of Object.entries(listeners)) {
    await open({ keydown }); await key('Escape'); see(`${name}: Escape in the field`, last())
    if (name === 'every Escape asks') { await key('Escape'); see('   Escape again, in the question', last()); for (let i = 0; i < 3; i++) await key('Escape'); see('   three more', last()) }
    await open({ keydown }); await key('Tab'); await key('Tab'); await key('Enter'); await key('Escape'); see(`${name}: popover open in the dialog, Escape`, `popover ${await page.locator('#pp').isVisible() ? 'open' : 'closed'}, ${last()}`)
    for (const opener of ['Alt+ArrowDown', 'Space']) {
      await open({ keydown }); await key('Tab'); await key(opener)
      const before = said.length; await key('Escape')
      see(`${name}: select opened by ${opener}, Escape`, said.length > before ? last() : 'the page heard no keyup')
    }
  }

  // Where closedby is unknown (Safari before 27.3), the attribute is not there to hold Escape; the cancel listener still asks.
  await open({ attrs: '' }); await key('Escape'); see('no closedby: Escape', last())
  await key('Enter'); await key('Escape'); see('no closedby: Keep writing, Escape', last())
  await key('Enter'); await key('Escape'); see('no closedby: Keep writing, Escape', last())
  await open({ attrs: '' }); for (let i = 0; i < 6; i++) await key('Escape'); see('no closedby: six Escapes, nothing between', last())
})
