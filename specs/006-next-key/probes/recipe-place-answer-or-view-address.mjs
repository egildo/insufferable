// The same three panels in four forms: tabs, tabs + location.hash, tabs + replaceState, links with real loads.
// The probe plays the server. Forms: 1, 2, 3, 3p (practical-pig: no hashchange), 4; 2late and 2nopd answer after 300 ms.
import { probe } from './browser.mjs'

const names = ['Overview', 'Ledger', 'History']
const ids = names.map((n) => n.toLowerCase())
const text = (n) => Array.from({ length: 8 }, (_, i) => `<p>${n} line ${i + 1}: five kilograms of quince, weighed and written down.</p>`).join('')
const panel = (n) => `<section id="${n.toLowerCase()}"><h2>${n}</h2><label>Note on ${n} <input></label>${text(n)}</section>`

const app = (form) => `<script type="module">
  import '/dist/components/tabs.js'
  const ids = ${JSON.stringify(ids)}
  const list = document.querySelector('insufferable-tabs')
  const asked = () => new URLSearchParams(location.hash.slice(1)).get('panel')
  const draw = (id) => { for (const t of list.children) t.setAttribute('aria-selected', String(t.value === (ids.includes(id) ? id : 'overview'))) }
  draw(asked())
  ${form === '3p' ? '' : `addEventListener('hashchange', () => draw(asked()))`}
  document.addEventListener('command', (e) => {
    if (e.target !== list || e.command !== '--select') return
    const id = e.source.value
    ${form === '2' ? `e.preventDefault(); location.hash = 'panel=' + id` : ''}
    ${form === '2late' ? `e.preventDefault(); setTimeout(() => { location.hash = 'panel=' + id }, 300)` : ''}
    ${form === '2nopd' ? `setTimeout(() => { location.hash = 'panel=' + id }, 300)` : ''}
    ${form.startsWith('3') ? `e.preventDefault(); history.replaceState(null, '', '#panel=' + id); draw(id)` : ''}
  }, true)
</script>`

const document_ = (form, url) => {
  const head = (title) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><link rel="stylesheet" href="/dist/insufferable.css">`
  if (form === 'elsewhere') return `${head('Elsewhere')}<p>Elsewhere</p>`
  const away = '<p><a id="away" href="/p/elsewhere">Elsewhere</a></p>'
  if (form === '4') {
    const asked = url.searchParams.get('panel')
    const n = names[Math.max(0, ids.indexOf(asked))]
    return `${head(`${n} · Folder`)}<nav aria-label="Folder">${names.map((m) => `<a href="?panel=${m.toLowerCase()}"${m === n ? ' aria-current="page"' : ''}>${m}</a>`).join(' ')}</nav>${panel(n)}${away}`
  }
  const tabs = `<insufferable-tabs aria-label="Folder">${names.map((n) => `<button value="${n.toLowerCase()}" aria-controls="${n.toLowerCase()}">${n}</button>`).join('')}</insufferable-tabs>`
  const script = form === '1' ? '<script type="module" src="/dist/components/tabs.js"></script>' : app(form)
  return `${head('Folder')}${tabs}${names.map(panel).join('')}${away}${script}`
}

await probe('place or view: the address', async ({ page: first, base, engine, see, expect }) => {
  const browser = first.context().browser()
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const url = (form, rest = '') => `${base}/p/${form}${rest}`
  const addr = (form, id) => (form === '4' ? `?panel=${id}` : `#panel=${id}`)
  const settle = (page, ms = 450) => page.waitForTimeout(ms)
  const open = async (form, rest = '', { delay, ...options } = {}) => {
    const context = await browser.newContext({ viewport: { width: 600, height: 500 }, ...options })
    await context.route('**/p/**', (route) => {
      const u = new URL(route.request().url())
      return route.fulfill({ contentType: 'text/html', body: document_(u.pathname.split('/').pop(), u) })
    })
    if (delay) await context.route('**/dist/components/tabs.js', async (route) => { await new Promise((d) => setTimeout(d, delay)); await route.continue() })
    const page = await context.newPage()
    page.on('pageerror', (e) => console.log(`  page error: ${e.message}`))
    await page.goto(url(form, rest), { waitUntil: delay ? 'commit' : 'load' })
    if (!delay) await settle(page, 200)
    return page
  }
  const state = (page) => page.evaluate(() => {
    const a = document.activeElement
    const selected = document.querySelector('[role=tab][aria-selected=true], [aria-current=page]')?.textContent ?? null
    return {
      address: location.search + location.hash,
      selected,
      shown: [...document.querySelectorAll('section')].filter((s) => s.checkVisibility()).map((s) => s.id).join('+'),
      focus: !a || a === document.body ? 'body' : `${a.localName} ${(a.getAttribute('role') === 'tab' ? a.textContent : a.id || a.textContent).slice(0, 20)}${a.getAttribute('tabindex') === '-1' ? ' (tabindex -1)' : ''}`,
      title: document.title,
    }
  })
  const length = (page) => page.evaluate(() => history.length)
  // Choose a panel as a keyboard would: the arrow on a tab list, Enter on a link.
  const choose = async (page, form, n) => {
    if (form === '4') await page.getByRole('link', { name: n, exact: true }).press('Enter')
    else await page.getByRole('tab', { name: n }).click()
    await settle(page)
  }
  const forms = ['1', '2', '3', '3p', '4']

  console.log(' -- Right twice, then Back')
  const gained = { 1: 0, 2: 2, 3: 0, '3p': 0, 4: 2 }
  for (const form of forms) {
    const page = await open('elsewhere')
    await page.goto(url(form)); await settle(page, 300)
    const before = await length(page)
    if (form === '4') { await choose(page, form, 'Ledger'); await choose(page, form, 'History') }
    else {
      await page.getByRole('tab', { name: 'Overview' }).focus()
      for (let i = 0; i < 2; i++) { await page.keyboard.press('ArrowRight'); await settle(page) }
    }
    see(`${form} after two choices`, await state(page))
    expect(`${form}: history steps gained`, (await length(page)) - before, gained[form])
    await page.goBack(); await settle(page)
    const back = await state(page)
    see(`${form} one Back`, back)
    if (form === '2') {
      expect('2: Back, selected and panel and address agree', [back.selected, back.shown, back.address], ['Ledger', 'ledger', '#panel=ledger'])
      expect('2: Back, keyboard stays on the tab just left', back.focus, 'button History (tabindex -1)')
      await page.keyboard.press(tab); see('2 then Tab', (await state(page)).focus)
      await page.getByRole('tab', { name: 'History' }).focus(); await page.keyboard.press('Shift+' + tab); see('2 or Shift+Tab', (await state(page)).focus)
      await page.getByRole('tab', { name: 'History' }).focus(); await page.keyboard.press('ArrowLeft'); await settle(page); see('2 or Left', await state(page))
    }
    await page.context().close()
  }
  { // focus inside the panel that Back takes away
    const page = await open('2')
    await choose(page, '2', 'Ledger')
    await page.locator('#ledger input').focus()
    await page.goBack(); await settle(page)
    see('2: focus in the Ledger note, then Back', await state(page))
    await page.keyboard.press(tab); see('2: and the next Tab', (await state(page)).focus)
    await page.context().close()
  }

  console.log(' -- leave and return, reload, copy, paste')
  for (const form of forms) {
    const page = await open(form)
    await choose(page, form, 'Ledger')
    await page.click('#away'); await settle(page)
    await page.goBack(); await settle(page)
    see(`${form} left by a link, Back`, await state(page))
    await page.reload(); await settle(page)
    see(`${form} reload`, await state(page))
    const copied = page.url()
    const fresh = await open('elsewhere')
    await fresh.goto(copied); await settle(fresh)
    see(`${form} copied address opened afresh`, await state(fresh))
    await fresh.goto(url(form, addr(form, 'history'))); await settle(fresh)
    const pasted = await state(fresh)
    see(`${form} History address pasted in the same tab`, pasted)
    expect(`${form}: paste shows`, pasted.shown, form === '1' ? 'overview' : form === '3p' ? 'ledger' : 'history')
    for (const extra of [fresh]) await extra.context().close()
    await page.context().close()
    for (const rest of [addr(form, 'accounts')]) {
      const lost = await open(form, rest)
      see(`${form} address naming no panel`, await state(lost))
      await lost.context().close()
    }
  }

  console.log(' -- modified and middle click on Ledger')
  for (const form of ['1', '2', '3', '4']) {
    for (const [label, options] of [['modified', { modifiers: ['ControlOrMeta'] }], ['middle', { button: 'middle' }]]) {
      if (label === 'middle' && engine === 'webkit') continue // Playwright's WebKit times out on a middle click even on a bare page
      const page = await open(form)
      const tabs = []
      page.context().on('page', (p) => tabs.push(p))
      await page.getByRole(form === '4' ? 'link' : 'tab', { name: 'Ledger' }).click(options)
      await page.waitForTimeout(1200)
      see(`${form} ${label}`, { newTabs: tabs.length, on: tabs[0]?.url().replace(base, '') ?? null, here: (await state(page)).shown })
      await page.context().close()
    }
  }

  console.log(' -- typed text, switch away and back')
  for (const form of ['1', '2', '3', '4']) {
    const page = await open(form)
    await page.fill('#overview input', 'typed')
    await choose(page, form, 'Ledger'); await choose(page, form, 'Overview')
    const value = await page.inputValue('#overview input')
    see(`${form} by the controls`, value || '(empty)')
    expect(`${form}: text kept`, value, form === '4' ? '' : 'typed')
    if (form === '4') { await page.goBack(); await page.goBack(); await settle(page); see('4 by Back twice instead', (await page.inputValue('#overview input')) || '(empty)') }
    await page.context().close()
  }

  console.log(' -- script off, and the module two seconds late, on the Ledger address')
  for (const form of ['1', '2', '3', '4']) {
    const rest = form === '1' ? '' : addr(form, 'ledger')
    const off = await open(form, rest, { javaScriptEnabled: false })
    see(`${form} script off`, await state(off))
    await off.context().close()
    const page = await open(form, rest, { delay: 2000 })
    await page.locator('section p').first().waitFor()
    await page.waitForTimeout(600)
    const top = () => page.evaluate(() => document.elementFromPoint(40, 250)?.textContent.slice(0, 16))
    const early = await state(page)
    await page.mouse.wheel(0, 200); await page.waitForTimeout(300)
    const reading = await top()
    await page.waitForTimeout(2000)
    see(`${form} module late`, { before: early.shown, after: (await state(page)).shown, readingBefore: reading, atTheSameSpotAfter: await top() })
    await page.context().close()
  }

  console.log(' -- the app answers after 300 ms: Right, 100 ms, Right')
  for (const form of ['2late', '2nopd']) {
    const page = await open(form)
    await page.evaluate(() => {
      window.log = []
      const note = () => {
        const s = document.querySelector('[aria-selected=true]').value
        const line = `${s}/${location.hash.slice(7) || 'overview'}`
        if (window.log.at(-1)?.[0] !== line) window.log.push([line, performance.now()])
        requestAnimationFrame(note)
      }
      note()
    })
    await page.getByRole('tab', { name: 'Overview' }).focus()
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100); await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(900)
    // Painted states only (read once a frame), with how long each stood.
    const log = await page.evaluate(() => window.log.map(([l, at], i, all) => [l, Math.round((all[i + 1]?.[1] ?? performance.now()) - at)]))
    see(`${form} selected/address, painted, ms`, log)
    expect(`${form}: tab and address disagree for over 50 ms`, log.some(([l, ms]) => ms > 50 && l.split('/')[0] !== l.split('/')[1]), form === '2nopd')
    await page.context().close()
  }
})
