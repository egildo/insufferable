// "A little wider", without a drag: two buttons, a range and three radios, each setting the splitter's `value` on dev/shell.html.
// Controls: a click or tap on the splitter itself must do nothing; setting `.value` must send no event until the glue sends one.
// CASE=buttons,range,radios,overlay,dir,target runs some of them.
import { probe as run } from './browser.mjs'

const only = process.env.CASE?.split(',')
const probe = (name, steps) => !only || only.includes(name) ? run(`width: ${name}`, steps, { viewport: { width: 1400, height: 700 }, hasTouch: true }) : null
const settle = (page) => page.waitForTimeout(200)

// The glue under test, written into the page only. `say` makes the splitter speak as its own keyboard does.
const open = async (page, base) => {
  await page.goto(`${base}/dev/shell.html`)
  await page.waitForFunction(() => customElements.get('insufferable-splitter') && customElements.get('insufferable-shell'))
  await settle(page)
  await page.evaluate(() => {
    // The page has buttons of its own by now. They are taken out, so that only the glue under test is there.
    for (const row of document.querySelectorAll('p.width')) row.remove()
    window.heard = []
    for (const t of ['input', 'change']) document.addEventListener(t, (e) => { if (e.target.matches('insufferable-splitter')) heard.push(t) })
    window.split = (id) => document.querySelector(`insufferable-splitter[aria-controls=${id}]`)
    window.say = true
    window.to = (id, v) => { const s = split(id), before = s.value; s.value = v; if (say && s.value !== before) { s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })) } }
    window.buttons = (id, label) => {
      const row = document.createElement('p'); row.id = `w-${id}`
      for (const [word, by] of [['Narrower', -20], ['Wider', 20]]) {
        const b = document.createElement('button'); b.type = 'button'; b.id = `${word}-${id}`; b.textContent = word
        if (label) b.setAttribute('aria-label', `${word}: ${label}`)
        b.onclick = () => to(id, split(id).value + by)
        row.append(b)
      }
      document.querySelector(`#${id} > header`).after(row)
    }
  })
}
const state = (page, id) => page.evaluate((id) => ({ width: Math.round(document.getElementById(id).getBoundingClientRect().width), value: split(id).value, now: Number(split(id).getAttribute('aria-valuenow')) }), id)
const rect = (page, sel) => page.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } })

await probe('buttons', async ({ page, base, see, expect }) => {
  await open(page, base)
  const start = await state(page, 'structure'); see('at rest', start)
  const at = await rect(page, 'insufferable-splitter[aria-controls=structure]')
  await page.mouse.click(at.x + at.w / 2, at.y + 300); await page.touchscreen.tap(at.x + at.w / 2, at.y + 300); await settle(page)
  expect('click and tap on the splitter change nothing (control)', await state(page, 'structure'), start)
  expect('  and send nothing', await page.evaluate(() => heard.splice(0)), [])
  await page.evaluate(() => { buttons('structure'); say = false })
  await page.click('#Wider-structure')
  expect('setting .value alone: heard by a listener (control)', await page.evaluate(() => heard), [])
  await page.evaluate(() => { say = true })
  await page.click('#Wider-structure')
  expect('with the two events sent', await page.evaluate(() => heard.splice(0)), ['input', 'change'])
  const before = await rect(page, '#Wider-structure')
  await page.tap('#Wider-structure'); await settle(page)
  see('after two clicks and a tap', await state(page, 'structure'))
  see('the button moved with the pane (x before, after), row at the start edge', [before.x, (await rect(page, '#Wider-structure')).x])
  await page.focus('#Narrower-structure'); await page.keyboard.press('Enter'); await page.keyboard.press('Space')
  see('after Enter and Space on Narrower', await state(page, 'structure'))
  await page.focus('#Wider-structure'); for (let i = 0; i < 7; i++) await page.keyboard.press('Enter')
  await page.evaluate(() => heard.splice(0)); await page.keyboard.press('Enter')
  expect('at the largest: value, events, focus', [(await state(page, 'structure')).value, await page.evaluate(() => heard), await page.evaluate(() => document.activeElement.id)], [100, [], 'Wider-structure'])
  see('largest', await state(page, 'structure'))
  await page.evaluate(() => { to('structure', 0) }); see('smallest', await state(page, 'structure'))
  await page.evaluate(() => { document.getElementById('Wider-structure').addEventListener('click', (e) => { e.target.disabled = split('structure').value === 100 }); to('structure', 90) })
  await page.focus('#Wider-structure'); await page.keyboard.press('Enter'); await settle(page)
  see('focus after the button disables itself', await page.evaluate(() => document.activeElement.id || document.activeElement.tagName))
  await page.keyboard.press('Tab'); see('  next Tab', await page.evaluate(() => document.activeElement.id || document.activeElement.outerHTML.slice(0, 50)))
  await page.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'block-size:1500px;flex:none'; document.getElementById('structure').append(d); document.getElementById('structure').scrollTop = 400 })
  see('button row after the pane scrolls 400: its bottom against the pane top', [(await rect(page, '#Wider-structure')).y + 34, (await rect(page, '#structure')).y])
  await page.evaluate(() => { document.getElementById('structure').scrollTop = 0; buttons('styles') })
  see('two panes, plain words: accessible names', await page.getByRole('button', { name: /^(Wider|Narrower)$/ }).count())
  await page.evaluate(() => { for (const id of ['structure', 'styles']) document.getElementById(`w-${id}`).remove(); buttons('structure', 'Structure'); buttons('styles', 'Styles') })
  expect('with aria-label "Wider: <pane>", one button each', [await page.getByRole('button', { name: 'Wider: Structure' }).count(), await page.getByRole('button', { name: 'Wider: Styles' }).count()], [1, 1])
  // The far pane: it grows toward the start, so a row at its start edge moves under the pointer.
  const far = await rect(page, '#Wider-styles'); await page.click('#Wider-styles'); await settle(page)
  see('far pane, Wider x before and after, row at the start edge', [far.x, (await rect(page, '#Wider-styles')).x])
  await page.$eval('#w-styles', (p) => { p.style.textAlign = 'end' })
  const far2 = await rect(page, '#Wider-styles'); await page.click('#Wider-styles'); await settle(page)
  see('far pane, row at the end edge', [far2.x, (await rect(page, '#Wider-styles')).x])
  // And a button at the end of the near pane's head, where the shell puts a head's buttons.
  await page.evaluate(() => { to('structure', 30); document.querySelector('#structure > header').append(document.getElementById('Wider-structure')) })
  const head = await rect(page, '#Wider-structure'); await page.click('#Wider-structure'); await settle(page)
  see('near pane, Wider in the head (pushed to the end)', [head.x, (await rect(page, '#Wider-structure')).x])
})

await probe('dir', async ({ page, base, see, expect }) => {
  await open(page, base)
  for (const dir of ['ltr', 'rtl']) {
    await page.evaluate((dir) => { document.documentElement.dir = dir; for (const id of ['structure', 'styles']) { document.getElementById(`w-${id}`)?.remove(); buttons(id) } }, dir)
    for (const id of ['structure', 'styles']) {
      await page.evaluate((id) => to(id, 30), id); const a = (await state(page, id)).width
      await page.click(`#Wider-${id}`); await settle(page)
      const b = (await state(page, id)).width
      expect(`${dir} ${id}: Wider widens (${a} to ${b})`, b > a, true)
    }
  }
})

await probe('range', async ({ page, base, see, expect }) => {
  await open(page, base)
  await page.evaluate(() => {
    const l = document.createElement('label'); l.innerHTML = 'Structure width <input id="r" type="range" min="0" max="100">'
    document.querySelector('#structure > header').after(l)
    r.value = split('structure').value
    r.oninput = () => { split('structure').value = r.value; split('structure').dispatchEvent(new Event('input', { bubbles: true })) }
    r.onchange = () => split('structure').dispatchEvent(new Event('change', { bubbles: true }))
  })
  see('range target', await rect(page, '#r'))
  const read = async () => ({ ...(await state(page, 'structure')), range: Number(await page.inputValue('#r')), track: (await rect(page, '#r')).w })
  const box = await rect(page, '#r'); const x = box.x + box.w * 0.75, y = box.y + box.h / 2
  await page.mouse.click(x, y); await settle(page); see('click at three quarters of the track', await read())
  see('  heard', await page.evaluate(() => heard.splice(0)))
  await page.mouse.click(x, y); await settle(page); see('the same point again', await read())
  await page.evaluate(() => { r.value = 0; r.oninput() }); const b2 = await rect(page, '#r'); await page.touchscreen.tap(b2.x + b2.w * 0.75, y); await settle(page); see('emulated tap at three quarters, from 0', await read())
  await page.focus('#r'); await page.keyboard.press('ArrowRight'); see('ArrowRight', await read())
  await page.keyboard.press('End'); see('End', await read())
  await page.evaluate(() => { r.style.inlineSize = '8rem'; r.value = 0; r.oninput() }); const b3 = await rect(page, '#r')
  await page.mouse.click(b3.x + b3.w * 0.75, y); await settle(page); const one = await read(); await page.mouse.click(b3.x + b3.w * 0.75, y); await settle(page)
  expect('a track of fixed length: the same point gives the same value twice', (await read()).value, one.value)
  see('fixed track', await read())
  await page.focus('insufferable-splitter[aria-controls=structure]'); await page.keyboard.press('Home')
  see('after Home on the splitter, the range still says', await read())
  await page.evaluate(() => { r.value = 30; document.documentElement.dir = 'rtl' }); const b4 = await rect(page, '#r')
  await page.mouse.click(b4.x + b4.w * 0.1, b4.y + b4.h / 2); await settle(page); see('rtl, click near the left end of the track', await read())
})

await probe('radios', async ({ page, base, see, expect }) => {
  await open(page, base)
  await page.evaluate(() => {
    const f = document.createElement('fieldset'); f.className = 'choices'; f.id = 'w'
    f.innerHTML = '<legend>Structure width</legend>' + [['Narrow', 0], ['Usual', 31], ['Wide', 100]].map(([w, v]) => `<label><input type="radio" name="sw" value="${v}"${v === 31 ? ' checked' : ''}> ${w}</label>`).join('')
    document.querySelector('#structure > header').after(f)
    f.onchange = (e) => to('structure', Number(e.target.value))
  })
  see('radio box and its label', [await rect(page, '#w input'), await rect(page, '#w label')])
  await page.click('#w label:nth-of-type(3)'); await settle(page)
  expect('click Wide: value and events heard at the splitter', [(await state(page, 'structure')).value, await page.evaluate(() => heard.splice(0))], [100, ['input', 'change']])
  await page.tap('#w label:nth-of-type(1)'); await settle(page); expect('tap Narrow', (await state(page, 'structure')).value, 0)
  await page.focus('#w input:checked'); await page.keyboard.press('ArrowDown'); await settle(page)
  see('arrow down from Narrow', [await state(page, 'structure'), await page.evaluate(() => document.activeElement.value)])
  await page.focus('insufferable-splitter[aria-controls=structure]'); await page.keyboard.press('End')
  see('after End on the splitter, checked radio is still', await page.$eval('#w input:checked', (i) => i.value))
})

await probe('overlay', async ({ page, base, see, expect }) => {
  await open(page, base)
  await page.evaluate(() => buttons('structure'))
  await page.setViewportSize({ width: 900, height: 700 }); await settle(page)
  for (let i = 0; i < 3 && !await page.$eval('#structure', (p) => p.matches(':popover-open')); i++) { await page.click('button[aria-controls=structure]'); await settle(page) }
  const open1 = await page.$eval('#structure', (p) => p.matches(':popover-open'))
  see('overlay open', open1)
  if (!open1) return
  const a = await state(page, 'structure')
  expect('splitter hidden', await page.evaluate(() => split('structure').hidden), true)
  await page.click('#Wider-structure'); await page.click('#Wider-structure'); await settle(page)
  const b = await state(page, 'structure')
  expect('pane width unchanged by two presses', b.width, a.width)
  see('value before and after, unseen', [a.value, b.value])
  await page.keyboard.press('Escape'); await page.setViewportSize({ width: 1400, height: 700 }); await settle(page)
  see('widened again', await state(page, 'structure'))
  await page.addStyleTag({ content: 'insufferable-shell:state(narrow) #w-structure { display: none }' })
  await page.setViewportSize({ width: 900, height: 700 }); await settle(page)
  expect('hidden by :state(narrow)', await page.$eval('#w-structure', (p) => getComputedStyle(p).display), 'none')
  await page.setViewportSize({ width: 1400, height: 700 }); await settle(page)
  see('row shown again when wide', await page.$eval('#w-structure', (p) => getComputedStyle(p).display))
})

await probe('target', async ({ page, base, see }) => {
  await open(page, base)
  see('splitters and, for each, targets inside its 24px circle', await page.evaluate(() => [...document.querySelectorAll('insufferable-splitter:not([hidden])')].map((s) => {
    const r = s.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2
    const near = [...document.querySelectorAll('button, a[href], input, select, [tabindex="0"], [role=treeitem], insufferable-splitter')].filter((t) => t !== s && t.getBoundingClientRect().width).map((t) => { const b = t.getBoundingClientRect(); return [t, Math.hypot(Math.max(b.x - cx, 0, cx - b.right), Math.max(b.y - cy, 0, cy - b.bottom))] }).filter(([, d]) => d < 12).map(([t]) => t.outerHTML.slice(0, 40))
    return { of: s.getAttribute('aria-controls'), w: r.width, h: Math.round(r.height), near }
  })))
  await page.evaluate(() => buttons('structure'))
  see('a Wider button', await rect(page, '#Wider-structure'))
})
