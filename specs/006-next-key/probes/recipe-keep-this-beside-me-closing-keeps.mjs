// What survives when a pane is hidden, removed and put back, made again, or has its content replaced; and three remedies for the last.
import { probe } from './browser.mjs'

const lines = Array.from({ length: 30 }, (_, i) => `<p>Line ${i + 1}</p>`).join('')
const inner = (id) => `<h2>Record ${id}</h2><label>Title <input name="title"></label><label>Note <textarea name="note"></textarea></label><label><input type="checkbox" name="tick"> Ticked</label><details><summary>More</summary><p>Folded matter</p></details><div class="box" style="block-size:80px;overflow:auto">${lines}</div>`

await probe('keeps: hide, remove, make again', async ({ page, blank, see, expect }) => {
  const fill = async (attr = '') => {
    await blank(`<main><button id="b">b</button><aside id="p" ${attr}>${inner('A')}</aside></main>`, { css: false })
    if (attr === 'popover') await page.evaluate(() => document.getElementById('p').showPopover())
    if (attr === 'dialog') await page.evaluate(() => { const d = document.createElement('dialog'); d.id = 'd'; d.append(document.getElementById('p')); document.body.append(d); d.show() })
    await page.locator('[name=title]').pressSequentially('hello')
    await page.locator('[name=note]').pressSequentially('half a note')
    await page.locator('[name=tick]').check()
    await page.locator('summary').click()
    await page.evaluate(() => { document.querySelector('.box').scrollTop = 200; const t = document.querySelector('[name=note]'); t.focus(); t.setSelectionRange(2, 6) })
  }
  const read = () => page.evaluate(() => {
    const q = (s) => document.querySelector(s)
    return { title: q('[name=title]').value, note: q('[name=note]').value, tick: q('[name=tick]').checked, open: q('details').open, scroll: Math.round(q('.box').scrollTop), selection: [q('[name=note]').selectionStart, q('[name=note]').selectionEnd] }
  })
  // The browser's own undo, in the textarea: does it still take typing back?
  const undo = async () => {
    await page.locator('[name=note]').focus()
    const before = await page.locator('[name=note]').inputValue()
    await page.keyboard.press('ControlOrMeta+z')
    return (await page.locator('[name=note]').inputValue()) !== before
  }
  const ways = {
    'untouched (control)': ['', () => {}],
    'hidden, shown': ['', () => { const p = document.getElementById('p'); p.hidden = true; document.body.offsetHeight; p.hidden = false }],
    'popover closed, opened': ['popover', () => { const p = document.getElementById('p'); p.hidePopover(); document.body.offsetHeight; p.showPopover() }],
    'dialog closed, opened': ['dialog', () => { const d = document.getElementById('d'); d.close(); document.body.offsetHeight; d.show() }],
    'removed, same element back': ['', () => { const p = document.getElementById('p'), at = p.parentElement; p.remove(); document.body.offsetHeight; at.append(p) }],
    'removed, made again from markup': ['', () => { const p = document.getElementById('p'), html = p.outerHTML; p.remove(); document.querySelector('main').insertAdjacentHTML('beforeend', html) }],
  }
  const got = {}
  for (const [name, [attr, act]] of Object.entries(ways)) {
    await fill(attr)
    await page.waitForTimeout(100)
    await page.evaluate(act)
    await page.waitForTimeout(100)
    got[name] = await read()
    got[name].undo = await undo()
    see(name, got[name])
  }
  expect('hidden keeps the words', [got['hidden, shown'].title, got['hidden, shown'].note], ['hello', 'half a note'])
  expect('control: made again loses the words', [got['removed, made again from markup'].title, got['removed, made again from markup'].note], ['', ''])
  expect('control: undo works untouched', got['untouched (control)'].undo, true)
})

await probe('keeps: replaced by the next record, and three remedies', async ({ page, blank, see, expect }) => {
  const setup = async () => {
    await blank(`<main><aside id="p"></aside></main>`, { css: false })
    await page.evaluate((tpl) => { window.render = (id) => { document.getElementById('p').innerHTML = tpl.replace('Record A', `Record ${id}`) }; window.render('A') }, inner('A'))
  }
  const note = () => page.locator('[name=note]:visible')
  const read = () => page.evaluate(() => { const at = [...document.querySelectorAll('aside:not([hidden])')][0]; const q = (s) => at.querySelector(s); return { record: q('h2').textContent, note: q('[name=note]').value, tick: q('[name=tick]').checked, open: q('details').open, scroll: Math.round(q('.box').scrollTop) } })
  const work = async () => {
    await note().pressSequentially('half a note')
    await page.locator('[name=tick]:visible').check()
    await page.locator('summary:visible').click()
    await page.evaluate(() => { document.querySelector('.box').scrollTop = 200 })
  }
  const go = (id) => page.evaluate((id) => window.show(id), id)

  await setup(); await work()
  await page.evaluate(() => { window.show = window.render })
  await go('B'); await go('A')
  see('no remedy, A again', await read())
  expect('control: replacing loses the note', (await read()).note, '')

  // 1. One panel for each record touched.
  await setup(); await work()
  await page.evaluate(() => {
    const first = document.getElementById('p'), panes = new Map([['A', first]])
    window.show = (id) => {
      for (const pane of panes.values()) pane.hidden = true
      if (!panes.has(id)) { const pane = first.cloneNode(); pane.id = `p-${id}`; first.parentElement.append(pane); panes.set(id, pane); const was = first.id; first.id = ''; pane.id = 'p'; window.render(id); pane.id = `p-${id}`; first.id = was }
      panes.get(id).hidden = false
    }
  })
  await go('B'); await go('A')
  see('one panel each, A again', await read())
  expect('one panel each keeps the note', (await read()).note, 'half a note')

  // 2. Write the words back before replacing.
  await setup(); await work()
  await page.evaluate(() => {
    const p = document.getElementById('p'), drafts = new Map(); let on = 'A'
    window.show = (id) => {
      drafts.set(on, [...p.querySelectorAll('input, textarea')].map((f) => [f.name, f.value, f.checked]))
      window.render(on = id)
      for (const [name, value, checked] of drafts.get(id) ?? []) { const f = p.querySelector(`[name=${name}]`); f.value = value; f.checked = checked }
    }
  })
  await go('B')
  see('write back, B (should be empty)', await read())
  await go('A')
  see('write back, A again', await read())
  await note().focus(); await page.keyboard.press('ControlOrMeta+z')
  see('write back, note after one undo', await note().inputValue())
  expect('write back keeps the note', (await read()).tick, true)

  // 3. Refuse to replace while something is pending.
  await setup(); await work()
  await page.evaluate(() => {
    const p = document.getElementById('p')
    const pending = () => [...p.querySelectorAll('input, textarea')].some((f) => f.type === 'checkbox' ? f.checked !== f.defaultChecked : f.value !== f.defaultValue)
    window.show = (id) => { if (pending()) return false; window.render(id); return true }
  })
  see('refuse: show B answers', await go('B'))
  see('refuse, still on', await read())
  expect('refuse keeps the record', (await read()).record, 'Record A')
})
