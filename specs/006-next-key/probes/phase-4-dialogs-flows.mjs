// The tasks of a dialog: submit, refuse, correct, cancel, Escape, opener gone, menu to dialog, confirm over dialog.
import { probe } from './browser.mjs'
const scripts = '<script type="module" src="/dist/components/menu.js"></script><script type="module" src="/dist/components/combobox.js"></script><script type="module" src="/dist/components/calendar.js"></script>'
const tall = '<div style="height:600px"></div>'
const where = () => { const e = document.activeElement; return e === document.body ? 'body' : (e.id || e.name || e.textContent.trim().slice(0, 20)) }
const state = (page) => page.evaluate(() => [...document.querySelectorAll('dialog')].filter((d) => d.open).map((d) => d.id).join('+') || 'none')

await probe('submit, refuse, correct, cancel', async ({ page, see, expect, ax, blank, engine }) => {
  await blank(`${tall}<button type="button" id="op" commandfor="d" command="show-modal">Edit</button>${tall}
  <dialog id="d" aria-labelledby="d-t"><header><h2 id="d-t">Edit the recipe</h2><button type="button" class="plain" aria-label="Close" commandfor="d" command="close">x</button></header>
  <form method="dialog" id="f"><label>Title <input name="title" required autofocus></label><label>Notes <textarea name="notes"></textarea></label>
  <footer><button type="button" class="plain" commandfor="d" command="close">Cancel</button><button id="save" value="save" class="solid">Save</button></footer></form></dialog>`)
  await page.evaluate(() => {
    window.log = []; const d = document.getElementById('d'), f = document.getElementById('f'), t = f.title, s = document.getElementById('save')
    d.addEventListener('close', () => { log.push('close:' + d.returnValue); d.returnValue = '' })
    f.addEventListener('submit', (e) => {
      if (t.value !== 'Taken') return
      e.preventDefault(); log.push('submit'); if (s.ariaBusy === 'true') return
      s.ariaBusy = 'true'
      setTimeout(() => {
        s.removeAttribute('aria-busy'); t.setAttribute('aria-invalid', 'true'); t.setAttribute('aria-describedby', 'm')
        t.closest('label').insertAdjacentHTML('afterend', '<small id="m">That title is taken.</small>'); t.focus()
      }, 200)
    })
  })
  await page.locator('#op').scrollIntoViewIfNeeded()
  const y = await page.evaluate(() => scrollY)
  await page.focus('#op'); await page.keyboard.press('Enter')
  expect('open, focus', [await state(page), await page.evaluate(where)], ['d', 'title'])
  await page.keyboard.press('Enter')
  expect('empty required refused, stays', [await state(page), await page.evaluate(where)], ['d', 'title'])
  await page.keyboard.type('Taken'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
  expect('busy, button named', await page.evaluate(() => [document.getElementById('save').ariaBusy, document.getElementById('save').textContent]), ['true', 'Save'])
  await page.waitForTimeout(350)
  expect('refused: open, focus, words', await page.evaluate(() => [document.getElementById('d').open, document.activeElement.name, document.activeElement.value, scrollY]), [true, 'title', 'Taken', y])
  see('dialog tree', await ax('dialog'))
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('AX', nodes.filter((n) => !n.ignored && ['dialog', 'textbox'].includes(n.role?.value)).map((n) => `${n.role.value} "${n.name?.value}" desc="${n.description?.value ?? ''}" invalid=${n.properties?.find((p) => p.name === 'invalid')?.value.value}`))
  }
  await page.keyboard.press('Control+a'); await page.keyboard.type('Paste'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  expect('corrected: submitted and focus back', [await state(page), await page.evaluate(where), await page.evaluate(() => log.at(-1)), await page.evaluate(() => scrollY)], ['none', 'op', 'close:save', y])
  await page.keyboard.press('Enter'); await page.keyboard.type(' x'); await page.keyboard.press('Escape'); await page.waitForTimeout(100)
  expect('Escape: focus, words kept', [await state(page), await page.evaluate(where), await page.evaluate(() => [document.querySelector('[name=title]').value, log.at(-1), scrollY])], ['none', 'op', [ (await page.inputValue('[name=title]')), 'close:', y]])
  await page.keyboard.press('Enter'); await page.click('text=Cancel')
  expect('Cancel: focus back', [await state(page), await page.evaluate(where)], ['none', 'op'])
  await page.keyboard.press('Enter')
  await page.evaluate(() => document.getElementById('op').remove())
  await page.keyboard.press('Escape')
  see('opener discarded, then Escape', [await state(page), await page.evaluate(where), await page.evaluate(() => scrollY), y])
})

await probe('menu to dialog, confirm over dialog', async ({ page, see, expect, blank }) => {
  await blank(`${scripts}${tall}<button type="button" id="op" commandfor="m" command="toggle-popover">Actions</button><insufferable-menu id="m" popover><button type="button" id="mi" commandfor="d" command="show-modal">Edit</button></insufferable-menu>${tall}
  <dialog id="d" aria-labelledby="d-t"><header><h2 id="d-t">Edit the notebook</h2></header><form method="dialog"><label>Title <input name="title" autofocus></label>
  <button type="button" id="more" commandfor="m2" command="toggle-popover">More</button><insufferable-menu id="m2" popover><button type="button" id="mdel" commandfor="c" command="show-modal">Delete</button></insufferable-menu>
  <button type="button" id="del" commandfor="c" command="show-modal">Delete the notebook</button><footer><button value="save">Save</button></footer></form></dialog>
  <dialog id="c" class="small" role="alertdialog" aria-labelledby="c-t" aria-describedby="c-x"><header><h2 id="c-t">Delete it?</h2></header><p id="c-x">No copy is kept.</p><form method="dialog"><footer><button id="keep" value="keep" autofocus>Keep it</button><button value="delete">Delete</button></footer></form></dialog>`)
  await page.waitForFunction(() => customElements.get('insufferable-menu'))
  await page.locator('#op').scrollIntoViewIfNeeded()
  const y = await page.evaluate(() => scrollY)
  await page.focus('#op'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
  expect('menu item opened dialog', [await state(page), await page.evaluate(where)], ['d', 'title'])
  await page.keyboard.type('Quince')
  await page.focus('#more'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
  expect('menu in dialog: Escape closes menu only', [await state(page), await page.evaluate(where)], ['d', 'more'])
  await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
  expect('confirm from menu in dialog', [await state(page), await page.evaluate(where)], ['d+c', 'keep'])
  const box = await page.evaluate(() => { const r = document.getElementById('c').getBoundingClientRect(); return [Math.round((r.left + r.right) / 2 - innerWidth / 2), Math.round((r.top + r.bottom) / 2 - innerHeight / 2)] })
  see('confirm centre offset', box)
  await page.keyboard.press('Escape')
  expect('Escape closes confirm only', [await state(page), await page.evaluate(where)], ['d', 'more'])
  await page.focus('#del'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
  expect('Keep by Enter', [await state(page), await page.evaluate(where)], ['d', 'del'])
  await page.keyboard.press('Escape')
  expect('second Escape closes dialog, focus to menu button', [await state(page), await page.evaluate(where), await page.evaluate(() => scrollY)], ['none', 'op', y])
  expect('words kept', await page.inputValue('[name=title]'), 'Quince')
})

await probe('suggestions in dialog and drawer', async ({ page, see, expect, blank }) => {
  for (const [w, h] of [[1280, 720], [320, 256]]) for (const cls of ['', 'drawer']) {
    await page.setViewportSize({ width: w, height: h })
    await blank(`${scripts}<button type="button" id="op" commandfor="d" command="show-modal">Open</button><dialog id="d" class="${cls}" aria-labelledby="t"><header><h2 id="t">Plant</h2><button type="button" class="plain" aria-label="Close" commandfor="d" command="close">x</button></header>
    <form method="dialog"><insufferable-combobox results="Results: {n}"><label>Variety <input list="v" name="variety"></label><datalist id="v">${['Champion', 'Vranja', 'Meech', 'Portugal', 'Smyrna', 'Lescovac', 'Bereczki', 'Isfahan'].map((v) => `<option value="${v}">`).join('')}</datalist></insufferable-combobox><label>Note <input name="note"></label><footer><button value="save">Save</button></footer></form></dialog>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('#op'); await page.keyboard.press('Enter'); await page.waitForTimeout(450)
    await page.focus('[name=variety]'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(120)
    const k = `${cls || 'dialog'} ${w}x${h}`
    const geo = () => page.evaluate(() => {
      const i = document.querySelector('[name=variety]').getBoundingClientRect(), l = document.querySelector('[role=listbox]'), r = l.getBoundingClientRect()
      const o = l.querySelector('[aria-selected=true]')?.getBoundingClientRect()
      return { dx: Math.round(r.left - i.left), gapBelow: Math.round(r.top - i.bottom), gapAbove: Math.round(i.top - r.bottom), inWindow: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, optionSeen: o ? document.elementFromPoint(o.left + 5, o.top + o.height / 2)?.closest('[role=option]') != null : null }
    })
    see(`${k} list`, await geo())
    await page.keyboard.press('Escape')
    expect(`${k} Escape 1: list only`, [await state(page), await page.locator('[name=variety]').getAttribute('aria-expanded')], ['d', 'false'])
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
    expect(`${k} Enter on option: no submit`, [await state(page), await page.inputValue('[name=variety]')], ['d', 'Champion'])
    await page.locator('[name=variety]').fill('')
    await page.keyboard.press('ArrowDown'); await page.locator('[role=option]', { hasText: 'Vranja' }).click()
    expect(`${k} pointer choose`, [await state(page), await page.inputValue('[name=variety]'), await page.evaluate(where)], ['d', 'Vranja', 'variety'])
    await page.locator('[name=variety]').fill('My own'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
    expect(`${k} Escape 2: dialog, focus back`, [await state(page), await page.evaluate(where), await page.inputValue('[name=variety]')], ['none', 'op', 'My own'])
    await page.keyboard.press('Enter'); await page.waitForTimeout(450)
    expect(`${k} reopened: list shut`, await page.locator('[role=listbox]').evaluate((l) => l.matches(':popover-open')), false)
  }
})

await probe('calendar in a popover in a dialog', async ({ page, see, expect, blank }) => {
  for (const [w, h] of [[1280, 720], [320, 600], [320, 256]]) {
    await page.setViewportSize({ width: w, height: h })
    await blank(`${scripts}<button type="button" id="op" commandfor="d" command="show-modal">Open</button><dialog id="d" aria-labelledby="t"><header><h2 id="t">Pick</h2></header>
    <form method="dialog"><label>Name <input name="n" autofocus></label><button type="button" id="cal" commandfor="p" command="toggle-popover">Calendar</button><div id="p" popover role="group" aria-label="Pick a day"><insufferable-calendar month="2026-11" previous="Previous month" next="Next month"></insufferable-calendar></div><footer><button value="save">Save</button></footer></form></dialog>`)
    await page.waitForFunction(() => document.querySelector('insufferable-calendar table'))
    const k = `${w}x${h}`
    await page.focus('#op'); await page.keyboard.press('Enter'); await page.focus('#cal'); await page.keyboard.press('Enter')
    see(`${k} popover`, await page.evaluate(() => { const p = document.getElementById('p'), r = p.getBoundingClientRect(); return { open: p.matches(':popover-open'), r: [r.left, r.top, r.right, r.bottom].map(Math.round), scrollW: p.scrollWidth, clientW: p.clientWidth, scrollH: p.scrollHeight, clientH: p.clientHeight, types: [...new Set([...p.querySelectorAll('button')].map((b) => b.type))] } }))
    await page.focus('insufferable-calendar td button[tabindex="0"]')
    const dscroll = await page.evaluate(() => document.getElementById('d').scrollTop)
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('PageDown'); await page.keyboard.press('Enter')
    expect(`${k} day chosen by Enter: no submit, popover stays`, await page.evaluate((s) => [document.getElementById('d').open, document.getElementById('p').matches(':popover-open'), !!document.querySelector('insufferable-calendar').getAttribute('value'), document.activeElement.closest('insufferable-calendar') != null, document.getElementById('d').scrollTop === s], dscroll), [true, true, true, true, true])
    await page.keyboard.press('Escape')
    expect(`${k} Escape 1: popover only, focus to its button`, [await state(page), await page.evaluate(() => document.getElementById('p').matches(':popover-open')), await page.evaluate(where)], ['d', false, 'cal'])
    await page.keyboard.press('Escape')
    expect(`${k} Escape 2: dialog`, [await state(page), await page.evaluate(where)], ['none', 'op'])
  }
})
