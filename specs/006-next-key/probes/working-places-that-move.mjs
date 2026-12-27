// Where is the person after a pane is hidden, narrowed or laid over? dev/shell.html with a field and filler added to each pane.
// ONLY=close,narrow,across,split,scroll,control runs some of the cases.
import { probe } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const run = (name) => !only || only.includes(name)

await probe('working: places that move', async ({ page, base, blank, see, expect, ax, engine }) => {
  const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
  const size = async (width, height = 800) => { await page.setViewportSize({ width, height }); await settle() }

  async function load(width = 1400, height = 800, { close = true } = {}) {
    await page.setViewportSize({ width, height })
    await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => ['shell', 'splitter', 'toolbar', 'tree', 'tabs'].every((n) => customElements.get(`insufferable-${n}`)))
    await page.evaluate((close) => {
      document.querySelector('header.frame')?.remove()
      const filler = (n) => Array.from({ length: n }, (_, i) => `<p style="flex:none">Line ${i + 1} of filler text.</p>`).join('')
      for (const pane of document.querySelectorAll('.pane[id], main.pane')) {
        const id = pane.id || 'main'
        pane.insertAdjacentHTML('beforeend', `${filler(15)}<label style="flex:none">Field ${id} <input id="f-${id}"></label>${filler(30)}<button id="low-${id}" style="flex:none">Low ${id}</button>${filler(10)}`)
        if (close && pane.id) {
          pane.querySelector('header').insertAdjacentHTML('beforeend', `<button id="x-${id}">Close ${id}</button>`)
          document.getElementById(`x-${id}`).onclick = () => document.querySelector(`.dock [aria-controls="${id}"]`).setAttribute('aria-expanded', 'false')
        }
      }
    }, close)
    await settle()
  }

  const state = () => page.evaluate(() => {
    const a = document.activeElement
    const name = !a || a === document.body ? 'BODY' : a.id ? `#${a.id}` : a.getAttribute('aria-controls') ? `${a.localName}[${a.getAttribute('aria-controls')}]` : `${a.localName} "${a.textContent.trim().slice(0, 25)}"`
    const open = [...document.querySelectorAll('aside.pane[id]')].flatMap((p) => p.matches('[popover]') ? (p.matches(':popover-open') ? [`${p.id}(over)`] : []) : p.hidden ? [] : [p.id])
    return { focus: name, visible: a !== document.body && a.checkVisibility(), open }
  })
  const field = (id) => page.evaluate((id) => {
    const input = document.getElementById(`f-${id}`), pane = input.closest('.pane')
    const r = input.getBoundingClientRect(), p = pane.getBoundingClientRect()
    return { word: input.value, scroll: Math.round(pane.scrollTop), inView: input.checkVisibility() && r.top >= p.top && r.bottom <= p.bottom }
  }, id)
  async function type(id) {
    await page.locator(`#f-${id}`).evaluate((input) => { input.scrollIntoView({ block: 'center' }); input.focus({ preventScroll: true }) })
    await page.keyboard.type('hal')
    await settle()
  }
  const dock = (id) => page.locator(`.dock [aria-controls="${id}"]`)
  const tab = async (key = 'Tab') => { await page.keyboard.press(key); return (await state()).focus }
  const report = async (what, id) => see(what, { ...(await state()), ...(await field(id)) })

  if (run('close')) {
    for (const how of ['dock button, mouse', 'dock button, script click (focus not moved by the click)', 'close button inside, mouse', 'close button inside, keyboard']) {
      await load()
      await type('structure')
      await report(`[${how}] before`, 'structure')
      if (how.startsWith('dock button, mouse')) await dock('structure').click()
      else if (how.startsWith('dock button, script')) await dock('structure').evaluate((b) => b.click())
      else if (how.endsWith('mouse')) await page.click('#x-structure')
      else { await page.focus('#x-structure'); await page.evaluate(() => { document.getElementById('f-structure').closest('.pane').scrollTop = 300 }); await page.keyboard.press('Enter') }
      await settle()
      see('  after hiding', await state())
      see('  next Tab', await tab())
      await dock('structure').click()
      await settle()
      await report('  reopened by the dock (mouse)', 'structure')
    }
    // Escape on an overlay, focus inside it
    await load(900)
    await dock('structure').click(); await settle()
    await type('structure')
    await report('[overlay, Escape] before', 'structure')
    await page.keyboard.press('Escape'); await settle()
    see('  after Escape', await state())
    await page.keyboard.press('Enter'); await settle()
    await report('  Enter again on whatever has focus', 'structure')
    await load(900)
    await dock('structure').click(); await settle()
    await type('structure')
    await page.mouse.click(700, 400); await settle()
    see('[overlay, click outside] after', await state())
    await dock('structure').click(); await settle()
    await report('  reopened', 'structure')
  }

  if (run('narrow')) {
    for (const id of ['structure', 'main']) {
      await load()
      await type(id)
      await report(`[narrowing, focus in ${id}] 1400`, id)
      for (const width of [1200, 900, 380, 1400]) {
        await size(width)
        await report(`  ${width}`, id)
      }
      await page.keyboard.type('!')
      see('  typing "!" now lands: word', (await field(id)).word)
      see('  next Tab', await tab())
    }
    // Type in the overlay, then widen
    await load(900)
    await dock('resources').click(); await settle()
    await type('resources')
    await report('[overlay resources opened at 900, then widen] 900', 'resources')
    await size(1400)
    await report('  1400', 'resources')
    await load(900)
    await dock('structure').click(); await settle()
    await type('structure')
    await size(380)
    await report('[overlay at 900 becomes sheet at 380]', 'structure')
    // The splitter holds the focus when the window narrows
    await load()
    await page.focus('insufferable-splitter[aria-controls="structure"]')
    await size(900)
    see('[focus on the splitter, narrowed]', await state())
    await size(1400)
    see('  widened', await state())
  }

  if (run('across')) {
    await load(1400, 800, { close: false })
    for (const key of ['Shift+Tab', 'Tab']) {
      await page.focus('#f-main')
      const path = []
      for (let i = 0; i < 60; i++) {
        path.push(await tab(key))
        if (await page.evaluate(() => document.activeElement.getAttribute('role') === 'treeitem')) break
      }
      see(`[main field to the tree by ${key}] presses`, path.length)
      see('  path', path.join(' > '))
      const back = key === 'Tab' ? 'Shift+Tab' : 'Tab'
      let n = 0
      while (n < 60) { n++; if (await tab(back) === '#f-main') break }
      see(`  and back by ${back}`, n)
    }
    const tree = await ax('body')
    see('[landmarks and headings]', '\n' + tree.split('\n').filter((line) => /^\s*- (main|complementary|toolbar|navigation|banner|region|heading|dialog|separator)\b/.test(line)).join('\n'))
    see('[accesskeys and skip links]', await page.evaluate(() => ({ accesskey: document.querySelectorAll('[accesskey]').length, hashLinks: document.querySelectorAll('a[href^="#"]').length })))
    await page.focus('#f-main')
    await page.keyboard.press('F6'); await settle()
    see('[F6 from the main field, page only]', (await state()).focus)
  }

  if (run('split')) {
    await load()
    const read = (id) => page.evaluate((id) => {
      const pane = document.getElementById(id), s = document.querySelector(`insufferable-splitter[aria-controls="${id}"]`)
      return { value: s.value, width: Math.round(pane.getBoundingClientRect().width), shown: pane.checkVisibility() }
    }, id)
    for (const id of ['structure', 'styles']) {
      await page.focus(`insufferable-splitter[aria-controls="${id}"]`)
      see(`[splitter ${id}] start`, await read(id))
      for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'Home', 'Enter', 'End', 'Enter', 'Enter']) {
        await page.keyboard.press(key)
        see(`  ${key}`, await read(id))
      }
    }
    await load()
    const s = page.locator('insufferable-splitter[aria-controls="structure"]')
    const box = await s.boundingBox()
    await s.click(); see('[single click on the splitter]', await read('structure'))
    await s.click({ position: { x: box.width - 1, y: 20 } }); see('  click at its edge', await read('structure'))
    await s.dblclick(); see('  double click', await read('structure'))
    await page.mouse.click(box.x + 150, 400); see('  click where the line is wanted', await read('structure'))
    await page.mouse.move(box.x + box.width / 2, 400); await page.mouse.down(); await page.mouse.move(0, 400, { steps: 5 }); await page.mouse.up()
    see('  control: a drag to the far left does move it', await read('structure'))
    await s.focus(); await page.keyboard.press('Enter'); see('  Enter after dragging to the smallest (it was 322 before the drag)', await read('structure'))
  }

  if (run('scroll')) {
    await load()
    await page.evaluate(() => {
      const rows = Array.from({ length: 30 }, (_, i) => `<tr><td>Row ${i + 1}</td><td>x</td></tr>`).join('')
      document.querySelector('main header').insertAdjacentHTML('afterend', `<insufferable-table style="flex:none;block-size:220px"><table aria-label="t"><thead><tr><th>A</th><th>B</th></tr></thead><tbody>${rows}</tbody></table></insufferable-table>`)
    })
    const tops = () => page.evaluate(() => ({ table: Math.round(document.querySelector('insufferable-table').scrollTop), main: Math.round(document.querySelector('main').scrollTop), window: Math.round(scrollY) }))
    const box = await page.locator('insufferable-table').boundingBox()
    await page.mouse.move(box.x + 100, box.y + 100)
    for (let i = 1; i <= 6; i++) {
      await page.mouse.wheel(0, 200)
      await page.waitForTimeout(i < 6 ? 100 : 800)
      see(`[wheel over the table] ${i}`, await tops())
    }
    await page.waitForTimeout(1500)
    await page.mouse.wheel(0, 200); await page.waitForTimeout(800)
    see('  one more, after a pause', await tops())
    for (const id of ['structure', 'main']) {
      await load()
      await page.focus(`#f-${id}`)
      const gap = () => page.evaluate(() => {
        const a = document.activeElement, pane = a.closest('.pane'), r = a.getBoundingClientRect(), p = pane.getBoundingClientRect()
        return { focus: a.id, above: Math.round(r.top - p.top), below: Math.round(p.bottom - r.bottom), outline: getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).outlineOffset }
      })
      await page.evaluate((id) => { document.getElementById(`f-${id}`).closest('.pane').scrollTop = 0; document.getElementById(`f-${id}`).focus({ preventScroll: true }) }, id)
      // WebKit's Tab skips buttons on a Mac; Alt+Tab reaches them
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await settle()
      see(`[Tab to a button below the fold of ${id}]`, await gap())
      await page.evaluate((id) => { const b = document.getElementById(`low-${id}`), pane = b.closest('.pane'); pane.scrollTop = pane.scrollHeight }, id)
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'); await settle()
      see(`  Shift+Tab back up`, await gap())
    }
    // 200%: half the CSS pixels each way
    await load(700, 400, { close: false })
    const boxes = () => page.evaluate(() => [document.scrollingElement, ...document.querySelectorAll('*')].filter((e, i) => (i === 0 || (e !== document.documentElement && /(auto|scroll)/.test(getComputedStyle(e).overflow))) && e.checkVisibility() && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map((e) => `${e.id || e.localName} ${e.scrollHeight > e.clientHeight + 1 ? 'down' : ''}${e.scrollWidth > e.clientWidth + 1 ? ' across' : ''} ${e.clientWidth}x${e.clientHeight}`))
    see('[700x400, nothing opened] scrolling boxes', await boxes())
    await dock('styles').click(); await settle()
    see('  with styles over the main pane', await boxes())
    await load(320, 256, { close: false })
    see('[320x256] scrolling boxes', await boxes())
    see('  main pane box', await page.evaluate(() => { const r = document.querySelector('main').getBoundingClientRect(); return { left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height) } }))
  }

  if (run('control')) {
    for (const who of ['outside button', 'inside button', 'script, focus stays in the field']) {
      await blank(`<div id="box" style="block-size:200px;overflow:auto"><p style="block-size:400px">x</p><input id="f"><button id="in">in</button><p style="block-size:400px">x</p></div><button id="out">out</button>
        <script>for (const b of [document.getElementById('in'), document.getElementById('out')]) b.onclick = () => box.hidden = true</script>`, { css: false })
      await page.locator('#f').evaluate((f) => { f.scrollIntoView({ block: 'center' }); f.focus() })
      await page.keyboard.type('hal')
      const before = await page.evaluate(() => box.scrollTop)
      if (who === 'outside button') await page.click('#out')
      else if (who === 'inside button') await page.click('#in')
      else await page.evaluate(() => { box.hidden = true })
      await settle()
      const hidden = await page.evaluate(() => document.activeElement.id || document.activeElement.localName)
      const next = await page.keyboard.press('Tab').then(() => page.evaluate(() => document.activeElement.id || document.activeElement.localName))
      await page.evaluate(() => { document.activeElement.blur(); box.hidden = false }); await settle()
      see(`[control, no shell: ${who}]`, { focusWhenHidden: hidden, nextTab: next, before, after: await page.evaluate(() => box.scrollTop), word: await page.inputValue('#f') })
    }
    await blank(`<input id="f"><button>other</button>`, { css: false })
    await page.focus('#f'); await size(380); expect('control: resizing a plain page keeps the focus', await page.evaluate(() => document.activeElement.id), 'f')
  }
}, { viewport: { width: 1400, height: 800 } })
