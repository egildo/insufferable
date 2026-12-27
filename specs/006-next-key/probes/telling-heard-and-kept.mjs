// What the copied toast example keeps, what a modal dialog does to a region outside it, and where a log holds its place.
import { probe } from './browser.mjs'

// Chromium only: the browser's own tree. Elsewhere Playwright has no door to it.
const tree = async (page, engine, words) => {
  if (engine !== 'chromium') return 'unknown (no access to this engine tree)'
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  return nodes.some((n) => !n.ignored && n.name?.value?.includes(words))
}
const toasts = (page) => page.locator('.toast').count()
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : `${a.tagName.toLowerCase()} "${a.getAttribute('aria-label') ?? a.textContent.trim()}"` })

await probe('toast example', async ({ page, base, engine, see, expect }) => {
  // Safari's engine leaves buttons out of plain Tab on a Mac; Option+Tab is its full tab order.
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.clock.install()
  await page.goto(`${base}/dev/toast.html`)
  await page.waitForFunction(() => customElements.get('insufferable-icon'))
  const undo = page.locator('.toast button', { hasText: 'Undo' })
  const raise = async () => { await page.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove())); await page.focus('#saved'); await page.keyboard.press('Enter') }
  const away = () => page.mouse.move(5, 500)
  const over = () => page.locator('.toast p').hover()
  const toUndo = async () => { for (let n = 1; n <= 12; n++) { await page.keyboard.press(tab); if (await undo.evaluate((b) => b === document.activeElement).catch(() => false)) return n } return 'not reached' }

  await raise(); await page.clock.runFor(7000)
  expect('control: untouched toast is gone at 7 s', await toasts(page), 0)

  await raise()
  see('Tab presses from the raising button to Undo', await toUndo())

  await raise(); await over(); await toUndo(); await page.clock.runFor(10_000)
  expect('control: pointer and focus both on it, 10 s', await toasts(page), 1)
  await away(); await page.clock.runFor(3500)
  expect('pointer leaves, focus stays on Undo, 3.5 s', await toasts(page), 1)
  see('focus then', await active(page))

  // focus alone, several trips in and out with the pointer: orphaned timers
  await raise(); await over(); await toUndo()
  await away()                              // timer A, 3 s
  await page.clock.runFor(1000)
  await page.focus('#saved')                // timer B; A no longer held by any name
  await over()                              // stops B only
  await page.clock.runFor(2500)
  expect('pointer back on it after leave+blur, 2.5 s later', await toasts(page), 1)

  await raise(); await over(); await away(); await over(); await away(); await over(); await page.clock.runFor(10_000)
  expect('control: pointer alone in and out thrice, resting on it', await toasts(page), 1)
  await away()

  // where focus goes
  await raise(); await toUndo()
  await page.keyboard.press('Enter'); await page.clock.runFor(100)
  see('toasts left after pressing Undo', await toasts(page))
  await page.keyboard.press(tab)
  see('focus after Tab from Undo', await active(page))
  await page.keyboard.press('Enter'); await page.clock.runFor(100)
  see('toasts left after Dismiss by Enter', await toasts(page))
  see('focus right after Dismiss', await active(page))
  await page.keyboard.press(tab)
  see('next Tab goes to', await active(page))
  await raise(); await over(); await toUndo(); await away(); await page.clock.runFor(3500)
  see('after time-out under focus: toasts, focus', [await toasts(page), await active(page)])
})

await probe('toast under a modal dialog', async ({ page, blank, engine, see, expect }) => {
  const reset = 'position:fixed;inset:auto 16px 16px auto;margin:0;border:0;padding:0;background:none;overflow:visible'
  for (const [name, attr, reshow] of [['plain region outside', '', false], ['popover opened at load', `popover="manual" style="${reset}"`, false], ['popover shown again after the dialog', `popover="manual" style="${reset}"`, true], ['control: region inside the dialog', '', false]]) {
    const inside = name.startsWith('control')
    const region = `<div class="toasts" role="status" id="r" ${attr}></div>`
    await blank(`<button id="o">Open</button>${inside ? '' : region}<dialog id="d"><p>Editing</p><button>OK</button>${inside ? region : ''}</dialog>`)
    await page.evaluate((reshow) => {
      if (r.popover) r.showPopover()
      d.showModal()
      if (reshow) { r.hidePopover(); r.showPopover() }
      window.hits = 0
      r.insertAdjacentHTML('beforeend', '<div class="toast"><p>Price changed</p><button class="plain">Undo</button></div>')
      r.querySelector('button').onclick = () => hits++
    }, reshow)
    await page.waitForTimeout(500)
    const box = await page.locator('.toast button').boundingBox()
    if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    const got = await page.evaluate(({ x, y }) => ({ topAtButton: document.elementFromPoint(x, y)?.textContent.trim().slice(0, 20), hits }), { x: box.x + box.width / 2, y: box.y + box.height / 2 })
    let focusable = await page.evaluate(() => { const b = r.querySelector('button'); b.focus(); return document.activeElement === b })
    see(name, { ...got, focusable, inTree: await tree(page, engine, 'Price changed') })
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${engine}-${name.replace(/\W+/g, '-')}.png` })
    if (inside) expect('control: button in the dialog takes the click', got.hits, 1)
  }
})

await probe('log that scrolls', async ({ page, blank, engine, see, expect, ax }) => {
  const line = (i) => `<li><time datetime="10:42">10:42</time> <small class="status ok">Done</small> <span>line ${i}</span></li>`
  const lines = Array.from({ length: 40 }, (_, i) => line(i)).join('')
  const run = async (reverse) => {
    await blank(`<div id="box" style="height:120px;overflow:auto${reverse ? ';display:flex;flex-direction:column-reverse' : ''}"><ol class="log" style="flex:none">${lines}</ol></div>`)
    return page.evaluate(({ add, reverse }) => {
      const list = box.firstElementChild
      const seen = () => [...list.children].find((li) => li.getBoundingClientRect().bottom > box.getBoundingClientRect().top + 1).textContent.match(/line \S+/)[0]
      const y = () => Math.round([...list.children].find((li) => li.textContent.includes('line 10')).getBoundingClientRect().top)
      box.scrollTop = reverse ? -300 : 200
      const out = {}
      let a = y(); list.insertAdjacentHTML('beforeend', add.replace('line X', 'new')); out.appendBelow = y() - a
      a = y(); list.insertAdjacentHTML('afterbegin', add.replace('line X', 'above')); out.insertAbove = y() - a
      a = y(); list.firstElementChild.remove(); list.firstElementChild.remove(); out.trimTwoAbove = y() - a
      return out
    }, { add: line('X'), reverse })
  }
  const plain = await run(false)
  see('px the line being read moves, plain box', plain)
  expect('append below holds the place', plain.appendBelow, 0)
  // The case that must move: at the very top no engine anchors, so a line put in above pushes the one being read.
  await run(false)
  const top = await page.evaluate((add) => {
    const li = box.querySelectorAll('li')[2], y = () => Math.round(li.getBoundingClientRect().top)
    box.scrollTop = 0; const a = y()
    box.firstElementChild.insertAdjacentHTML('afterbegin', add)
    return y() - a
  }, line('top'))
  expect('control: insert above at scrollTop 0 moves the line', top > 0, true)
  see('same, column-reverse box', await run(true))
  for (const reverse of [false, true]) {
    await run(reverse)
    see(`follows when at the end, ${reverse ? 'column-reverse, no script' : 'plain, no script'}`, await page.evaluate(({ add, reverse }) => {
      const list = box.firstElementChild
      box.scrollTop = reverse ? 0 : box.scrollHeight
      list.insertAdjacentHTML('beforeend', add)
      return list.lastElementChild.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom + 1
    }, { add: line('end'), reverse }))
  }
  await run(false)
  see('follow script: at end, then scrolled up', await page.evaluate((add) => {
    const list = box.firstElementChild
    const say = (html) => { const end = box.scrollHeight - box.scrollTop - box.clientHeight < 2; list.insertAdjacentHTML('beforeend', html); if (end) box.scrollTop = box.scrollHeight }
    box.scrollTop = box.scrollHeight; say(add)
    const followed = box.scrollHeight - box.scrollTop - box.clientHeight < 2
    box.scrollTop = 100; say(add)
    return { followed, stayedAt: box.scrollTop }
  }, line('s')))
  for (const role of ['', 'log']) {
    await blank(`<ol class="log" ${role && `role="${role}"`} aria-label="History">${line(1)}${line(2)}</ol>`)
    if (engine !== 'chromium') { see(`role="${role}" Playwright own tree, not the engine's`, await ax('ol')); continue }
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see(`role="${role}" browser tree`, nodes.filter((n) => !n.ignored && ['list', 'listitem', 'log'].includes(n.role.value)).map((n) => n.role.value))
  }
})

await probe('history with nothing but HTML', async ({ page, base, expect }) => {
  let posted
  await page.route('**/batches/7/restore', (route) => { posted = route.request().method(); route.fulfill({ body: 'restored' }) })
  // No clock is wound on: the page has no script to run one (and Playwright's fake clock hangs Firefox here).
  await page.goto(`${base}/specs/006-next-key/probes/telling-heard-and-kept-history.html`)
  await page.reload()
  await page.getByRole('button', { name: /Restore/ }).click()
  await page.waitForURL('**/restore')
  expect('reloaded, with no script, Restore still posts', posted, 'POST')
}, { javaScriptEnabled: false })
