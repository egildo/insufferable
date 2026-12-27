// The drawer: whole in the window, what the page answers while it leaves, show() over a list, the last field, and Reset.
// Controls: a box pushed off the edge (the overflow check), reducedMotion, the same list with an aside, an open modal drawer (a click must be lost).
import { probe } from './browser.mjs'

const drawers = `<button id="o" commandfor="d" command="show-modal">End</button> <button id="os" commandfor="s" command="show-modal">Start</button>
<dialog id="d" class="drawer" aria-label="End"><button id="c" commandfor="d" command="close">Close</button><label><input type="checkbox"> one</label></dialog>
<dialog id="s" class="drawer start" aria-label="Start"><button id="cs" commandfor="s" command="close">Close</button></dialog>`
const settle = (page) => page.waitForTimeout(550)
const open = (page, id) => page.evaluate((id) => document.getElementById(id).open, id)
const overflow = (page, act) => page.evaluate(async (act) => {
  let most = 0
  const el = document.documentElement
  new Function(act)()
  for (const end = performance.now() + 550; performance.now() < end;) {
    await new Promise(requestAnimationFrame)
    most = Math.max(most, el.scrollWidth - el.clientWidth, Math.abs(scrollX))
  }
  return most
}, act)

await probe('1 modal geometry', async ({ page, blank, expect, see }) => {
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 700 })
    for (const [name, html] of [['ltr', drawers], ['rtl page', `<div></div><script>document.documentElement.dir='rtl'</script>${drawers}`], ['rtl box', `<div dir="rtl">${drawers}</div>`]]) {
      await blank(html)
      const bad = []
      for (const [id, opener, closer, start] of [['d', '#o', '#c', false], ['s', '#os', '#cs', true]]) {
        for (const way of ['key', 'click']) {
          if (way === 'key') { await page.focus(opener); await page.keyboard.press('Enter') } else await page.click(opener)
          await settle(page)
          const got = await page.evaluate((id) => {
            const d = document.getElementById(id), r = d.getBoundingClientRect(), s = getComputedStyle(d)
            return { open: d.open, left: r.left, right: r.right, top: r.top, height: r.height, width: r.width, w: document.documentElement.clientWidth, h: innerHeight, bl: s.borderLeftWidth, br: s.borderRightWidth, rtl: s.direction === 'rtl' }
          }, id)
          const onRight = start === got.rtl
          const fine = got.open && got.top === 0 && got.height === got.h && got.left >= 0 && got.right <= got.w &&
            (onRight ? got.right === got.w && got.bl !== '0px' && got.br === '0px' : got.left === 0 && got.br !== '0px' && got.bl === '0px')
          if (!fine) bad.push({ id, way, ...got })
          if (way === 'key') await page.keyboard.press('Escape'); else await page.click(closer)
          await settle(page)
          if (await open(page, id)) bad.push({ id, way, left: 'still open' })
        }
        const most = await overflow(page, `document.getElementById('${id}').showModal()`)
        const out = await overflow(page, `document.getElementById('${id}').close()`)
        if (most || out) bad.push({ id, sideways: [most, out] })
      }
      expect(`${width} ${name}: not whole, wrong side or border, or sideways scroll`, bad, [])
    }
  }
  await blank('<p>x</p>')
  see('control, a box pushed off the right edge, sideways px', await overflow(page, `document.body.insertAdjacentHTML('beforeend', '<div style="position:absolute;right:-100px;width:100px">y</div>')`))
})

// Page controls where the drawer lies (right) and where only the shade lies (left).
const under = `<style>body{margin:0;max-inline-size:none}.p{position:fixed;width:30px;height:30px;padding:0}</style>
<button id="o" commandfor="d" command="show-modal" style="margin:8px">Open</button><input id="next" aria-label="next">
<button class="p" id="edge" style="right:8px;top:300px">e</button><button class="p" id="inner" style="right:270px;top:300px">i</button><button class="p" id="left" style="left:8px;top:300px">l</button>
<dialog id="d" class="drawer" aria-label="d"><button id="c" commandfor="d" command="close">Close</button></dialog>
<script>window.n={};addEventListener('click',e=>{n[e.target.id||e.target.tagName]=(n[e.target.id||e.target.tagName]||0)+1},true)</script>`

await probe('2 while it leaves', async ({ page, blank, expect, see }) => {
  await page.setViewportSize({ width: 800, height: 600 })
  for (const motion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion: motion })
    const leave = async (t) => {
      await blank(under)
      await page.focus('#o'); await page.keyboard.press('Enter'); await settle(page)
      await page.keyboard.press('Escape'); if (t) await page.waitForTimeout(t)
    }
    await blank(under)
    await page.click('#o'); await settle(page)
    for (const [x, y] of [[777, 315], [515, 315], [23, 315]]) await page.mouse.click(x, y)
    expect(`${motion}, control: clicks on the three while the drawer is open`, await page.evaluate(() => [n.edge ?? 0, n.inner ?? 0, n.left ?? 0]), [0, 0, 0])
    for (const t of [20, 50, 150, 300, 450]) {
      const lost = {}
      for (const [id, x] of [['edge', 777], ['inner', 515], ['left', 23]]) {
        await leave(t)
        await page.mouse.click(x, 315)
        const got = await page.evaluate((id) => n[id] ?? 0, id)
        if (!got) lost[id] = await page.evaluate(() => Object.keys(n).filter((k) => k !== 'o'))
      }
      see(`${motion}, click ${t} ms after Escape, lost (and who got it)`, lost)
      await leave(t)
      const at = await page.evaluate(() => {
        const a = document.activeElement, r = a.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        return { focus: a.id || a.tagName, hit: top === a }
      })
      await page.keyboard.press('Tab'); await page.keyboard.type('ab')
      expect(`${motion}, ${t} ms: focus, and Tab then typing reaches the page`, { ...at, typed: await page.inputValue('#next') }, { focus: 'o', hit: true, typed: 'ab' })
      await leave(t); await page.keyboard.press('Enter'); await settle(page)
      expect(`${motion}, ${t} ms: Enter after Escape presses the opener again`, await open(page, 'd'), true)
    }
    await leave(0)
    see(`${motion}, ms until the closing drawer is display:none`, await page.evaluate(async () => {
      const s = performance.now()
      while (getComputedStyle(document.getElementById('d')).display !== 'none') await new Promise(requestAnimationFrame)
      return Math.round(performance.now() - s)
    }))
  }
  // A submit button in the leaving drawer: does a late press still land on it?
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await blank(under.replace('<button id="c"', '<button id="send" type="button" style="position:fixed;right:270px;top:300px;width:30px;height:30px">s</button><button id="c"').replace('right:270px;top:300px">i', 'right:270px;top:300px">i'))
  await page.click('#o'); await settle(page)
  await page.keyboard.press('Escape'); await page.mouse.click(515, 315)
  see('a button inside the leaving drawer, pressed at once after Escape', await page.evaluate(() => n.send ?? 0))
  await page.click('#o'); await settle(page); await page.mouse.click(515, 315)
  expect('control: the same button, pressed while the drawer is open', await page.evaluate(() => n.send ?? 0), 1)
  // The press that got through: where was the drawer drawn when it did?
  await blank(under)
  await page.click('#o'); await settle(page)
  await page.keyboard.press('Escape'); await page.waitForTimeout(50)
  see('50 ms after Escape: left edge of the drawer (null when gone), against a press at x 515', await page.evaluate(() => d.getClientRects().length ? Math.round(d.getBoundingClientRect().left) : null))
})

await probe('3 open, close, open quickly', async ({ page, blank, expect }) => {
  for (const t of [0, 30, 150, 300]) {
    await blank(drawers)
    await page.focus('#o'); await page.keyboard.press('Enter')
    for (const key of ['Escape', 'Enter']) { await page.waitForTimeout(t); await page.keyboard.press(key) }
    await settle(page)
    expect(`${t} ms apart: open, at the right edge, focus inside`, await page.evaluate(() => [d.open, d.getBoundingClientRect().right === document.documentElement.clientWidth, d.contains(document.activeElement)]), [true, true, true])
  }
})

const rows = Array.from({ length: 12 }, (_, i) => `<li style="display:flex;justify-content:space-between">Batch ${i + 1} <button id="r${i}" type="button">Show</button></li>`).join('')
const beside = (tag) => `<button id="o" type="button">Filters</button><ul id="list">${rows}</ul>
<${tag} id="d" class="${tag === 'dialog' ? 'drawer' : ''}" aria-label="Filters"><button type="button">Close</button><label><input type="checkbox"> Ripe</label></${tag}>
<script>o.onclick=()=>d.show?.()</script>`
const covered = (page) => page.evaluate(() => [...document.querySelectorAll('#list button')].filter((b) => {
  const r = b.getBoundingClientRect()
  return r.top < innerHeight && !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
}).length)

await probe('4 show(), not modal', async ({ page, blank, expect, see }) => {
  for (const width of [390, 768, 1200, 1920]) {
    await page.setViewportSize({ width, height: 700 })
    await blank(beside('dialog')); await page.click('#o'); await settle(page)
    const n = await covered(page)
    await blank(beside('aside')); await settle(page)
    see(`${width}: row buttons covered, of 12: drawer`, n)
    expect(`${width}: control, aside covers`, await covered(page), 0)
  }
  // A page narrower than the window, and a table that is only as wide as its words.
  for (const width of [1200, 1300, 1400]) {
    await page.setViewportSize({ width, height: 700 })
    await blank(`<style>body{max-inline-size:40rem;margin-inline:auto}</style>${beside('dialog')}`); await page.click('#o'); await settle(page)
    see(`${width}, page column 40rem centred: covered`, await covered(page))
  }
  for (const width of [390, 1200]) {
    await page.setViewportSize({ width, height: 700 })
    await blank(beside('dialog')); await page.focus('#o'); await page.keyboard.press('Enter'); await settle(page)
    const first = await page.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.textContent}`)
    await page.keyboard.press('Escape'); await settle(page)
    see(`${width}: focus after show()`, first)
    expect(`${width}: still open after Escape`, await open(page, 'd'), true)
    await page.focus('#o')
    const hidden = [], order = []
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press(page.context().browser().browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')
      const s = await page.evaluate(() => {
        const a = document.activeElement, r = a.getBoundingClientRect()
        return [a.id || (d.contains(a) ? 'in drawer' : a.tagName), a === document.body || a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))]
      })
      order.push(s[0]); if (!s[1]) hidden.push(s[0])
    }
    see(`${width}: Tab from the opener`, order.join(' '))
    see(`${width}: focused and under the drawer`, hidden)
  }
  // It is not fixed: scroll the page.
  await page.setViewportSize({ width: 1200, height: 400 })
  await blank(`${beside('dialog')}<div style="height:2000px"></div>`); await page.click('#o'); await settle(page)
  await page.evaluate(() => scrollTo(0, 900))
  see('scrolled 900 px: position, top, bottom of the open drawer', await page.evaluate(() => [getComputedStyle(d).position, d.getBoundingClientRect().top, d.getBoundingClientRect().bottom]))
  await page.evaluate(() => scrollTo(0, 0))
  see('show() then close(): sideways px while it slides', [await overflow(page, 'd.close()'), await overflow(page, 'd.show()')])
})

await probe('5 the last field of a long drawer', async ({ page, base, expect, see }) => {
  for (const [width, height] of [[1280, 700], [390, 600], [320, 450]]) {
    await page.setViewportSize({ width, height })
    await page.goto(`${base}/dev/drawer.html`)
    await page.click('[commandfor=long][command=show-modal]'); await settle(page)
    const tab = page.context().browser().browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab'
    for (let i = 0; i < 6 && !await page.evaluate(() => document.activeElement.name === 'last'); i++) await page.keyboard.press(tab)
    const got = await page.evaluate(() => {
      const a = document.activeElement, d = a.closest('dialog'), r = a.closest('label').getBoundingClientRect()
      return { name: a.name, clear: Math.round(d.querySelector('footer').getBoundingClientRect().top - r.bottom), below: Math.round(r.top - d.querySelector('header').getBoundingClientRect().bottom) }
    })
    see(`${width}x${height}: px to footer, to header`, got)
    expect(`${width}x${height}: last field clear of both`, got.name === 'last' && got.clear >= 0 && got.below >= 0, true)
  }
})

await probe('the buttons of the examples', async ({ page, base, blank, expect }) => {
  await page.goto(`${base}/dev/drawer.html`)
  await page.click('[command=show-modal][commandfor=filters]')
  await page.selectOption('#filters select', 'Vranja'); await page.check('#filters [name=cooked]')
  await page.click('text=Reset')
  expect('Reset: open, variety, cooked', await page.evaluate(() => [filters.open, document.querySelector('[name=variety]').value, document.querySelector('[name=cooked]').checked]), [false, 'Vranja', true])
  for (const [where, html] of [['drawer in a form', (b) => `<form><dialog id="d" class="drawer">${b}</dialog></form>`], ['form in the drawer', (b) => `<dialog id="d" class="drawer"><form>${b}</form></dialog>`]]) {
    for (const type of ['', 'type="button"']) {
      await blank(`${html(`<input name="v" value="a"><button id="x" ${type} commandfor="d" command="close">Close</button>`)}<script>d.showModal()</script>`)
      await page.click('#x'); await settle(page)
      expect(`${where}, ${type || 'no type'}: Close leaves it open`, await open(page, 'd'), !type)
    }
  }
  await blank('<form><dialog id="d" class="drawer"><select name="v"><option>a<option>b</select><button id="x" type="reset" commandfor="d" command="close">Reset</button></dialog></form><script>d.showModal()</script>')
  await page.selectOption('select', 'b'); await page.click('#x'); await settle(page)
  expect('in a form, type="reset" with command="close": open, value', await page.evaluate(() => [d.open, document.querySelector('select').value]), [true, 'a'])
})
