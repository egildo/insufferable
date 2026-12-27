// "Log", tried with the copy's built stylesheet and the script exactly as the copy's log.md prints it.
import { probe } from './browser.mjs'
import { copy, read, serve } from './tried-news-copy.mjs'

console.log('copy', copy)
const DOC = read('src/components/log.md').match(/```js\n([\s\S]*?)```/)[1]
const script = (id) => `{ ${DOC.replace("getElementById('run')", `getElementById('${id}')`)}
  window.box = box; window.add = (n = 1) => { for (let i = 0; i < n; i++) { box.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>Printed a label</span></li>'); follow() } }
  window.gap = () => Math.round(box.scrollHeight - box.scrollTop - box.clientHeight) }`
const RUNBOX = '<style>#run { block-size: 300px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div>'

const RECIPE = `{ const box = document.getElementById('run'); window.box = box; window.add = () => { const was = box.scrollHeight - box.scrollTop - box.clientHeight < 2; box.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>Printed a label</span></li>'); if (was) box.scrollTop = box.scrollHeight }; window.gap = () => Math.round(box.scrollHeight - box.scrollTop - box.clientHeight) }`

await probe('log: columns with the built patch', async ({ page, base, see, expect }) => {
  const geometry = () => page.$$eval('ol.log', (all) => all.map((ol) => [...ol.querySelectorAll(':scope > li')].map((li) => {
    const a = ol.getBoundingClientRect(), box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left - a.left), Math.round(r.width), Math.round(r.height)] }
    return { time: box(li.querySelector('time')), mark: box(li.querySelector(':scope > small.status')), words: box(li.querySelector(':scope > :not(time, small.status)')) }
  })))
  const wider = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await page.setViewportSize({ width: 320, height: 800 })
  const path = 'a'.repeat(100)
  const html = `<style>body{margin:0} div{inline-size:300px}</style><div><ol class="log"><li><time datetime="10:42">10:42</time> <small class="status ok">Done</small> <span>Printed 2 pages</span></li><li><time datetime="10:43">10:43</time> <span>Page 2 could not be drawn because the image it asks for is not in the folder any more</span></li><li><time datetime="10:44">10:44</time> <span>${path}</span></li></ol></div>`
  await blankish(html)
  async function blankish(h) { await page.goto(`${base}/dev/log.html`); await page.setContent(`<!doctype html><link rel="stylesheet" href="${base}/dist/insufferable.css">${h}`, { waitUntil: 'load' }) }
  see('today', [await geometry(), await wider()])
  await serve(page)
  await blankish(html)
  const after = (await geometry())[0]
  see('patched', after)
  expect('one edge for the words', new Set(after.map((l) => l.words[0])).size, 1)
  expect('page not wider', await wider() <= 0, true)
  // neighbour: the frame's own log (page.js, no marks) and the shell's pane, today against patched
  for (const file of ['log', 'shell']) {
    await page.unroute('**/dist/insufferable.css'); await page.unroute(`**/dev/log.html`)
    await page.setViewportSize({ width: 1200, height: 800 })
    const open = async () => {
      await page.goto(`${base}/dev/${file}.html`)
      if (file === 'shell') { await page.waitForFunction(() => customElements.get('insufferable-shell')); await page.getByRole('button', { name: /Print log/ }).click() }
      else { await page.click('#add'); await page.click('#add') }
      await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200)
      return (await geometry())
    }
    const was = await open()
    await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: read('dist/insufferable.css') }))
    const is = await open()
    const marked = (g) => g.flat().filter((l) => l.mark).map((l) => [l.time, l.mark, l.words])
    see(`${file}: marked lines today / patched (first)`, [marked(was)[0], marked(is)[0]])
    if (file === 'shell') expect('neighbour, shell pane: marked lines do not move', marked(is), marked(was))
    else see('frame log (no marks) words today / patched', [was.at(-1), is.at(-1)])
  }
})

await probe('log: the document’s script in the shell’s pane', async ({ page, base, see, expect }) => {
  await serve(page)
  const settle = () => page.waitForTimeout(150)
  const gap = async () => { await settle(); return page.evaluate(() => gap()) }
  for (const [width, height] of [[1280, 600], [390, 600]]) {
    await page.setViewportSize({ width, height })
    await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => customElements.get('insufferable-shell'))
    await page.evaluate(() => { const ol = document.querySelector('#print-log ol'), d = document.createElement('div'); d.setAttribute('role', 'log'); d.setAttribute('aria-live', 'off'); d.setAttribute('aria-label', 'Print run'); ol.before(d); d.append(ol); ol.parentElement.parentElement.tabIndex = 0 })
    await page.addScriptTag({ content: script('print-log') })
    const toggle = page.getByRole('button', { name: /Print log/ })
    const open = async () => { await toggle.click(); await page.locator('#print-log').waitFor() }
    const shut = async () => { if (width < 600) await page.keyboard.press('Escape'); else await toggle.click(); await page.locator('#print-log').waitFor({ state: 'hidden' }) }
    await page.evaluate(() => add(60)); await open()
    expect(`${width}: never opened, opens at the end`, await gap() < 2, true)
    const times = []
    for (let i = 0; i < 4; i++) { await shut(); await page.evaluate(() => add(20)); await open(); times.push(await gap() < 2) }
    expect(`${width}: closed, lines, opened, four times`, times, [true, true, true, true])
    await page.evaluate(() => { box.scrollTop -= 300 }); await settle()
    const held = await page.evaluate(() => Math.round(box.scrollTop))
    await shut(); await page.evaluate(() => add(5)); await open(); await settle()
    see(`${width}: gone up, closed, reopened: place before, after`, [held, await page.evaluate(() => Math.round(box.scrollTop))])
    expect(`${width}: and not taken to the end`, await gap() > 2, true)
  }
})

await probe('log: the document’s script, a reader moving while lines arrive', async ({ page, blank, see, expect }) => {
  await serve(page)
  for (const [name, code] of [['the document', script('run')], ['the recipe, control', RECIPE]]) {
    for (const every of process.env.RATES?.split(',').map(Number) ?? [5, 100]) for (const how of ['one wheel notch up', 'five small wheel steps', 'ArrowUp', 'PageUp']) {
      await blank(RUNBOX)
      await page.addScriptTag({ content: code })
      await page.evaluate(() => { for (let i = 0; i < 60; i++) add() })
      await page.waitForTimeout(150)
      await page.evaluate((ms) => { window.timer = setInterval(() => add(), ms) }, every)
      const b = await page.locator('#run').boundingBox()
      await page.mouse.move(b.x + 100, b.y + 100)
      if (how === 'ArrowUp' || how === 'PageUp') { await page.focus('#run'); await page.keyboard.press(how) }
      else if (how === 'one wheel notch up') await page.mouse.wheel(0, -100)
      else for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -8); await page.waitForTimeout(30) }
      await page.waitForTimeout(600)
      await page.evaluate(() => clearInterval(timer))
      await page.waitForTimeout(100)
      see(`${name}, a line every ${every} ms, ${how}: she is this far from the end`, await page.evaluate(() => gap()))
    }
  }
})

await probe('log: the race made certain, and how often it is lost', async ({ page, blank, see }) => {
  await serve(page)
  for (const [name, code] of [['the document', script('run')], ['the recipe, control', RECIPE]]) {
    await blank(RUNBOX)
    await page.addScriptTag({ content: code })
    await page.evaluate(() => { for (let i = 0; i < 60; i++) add() }); await page.waitForTimeout(400)
    const first = await page.evaluate(() => gap())
    await page.evaluate(() => document.fonts.ready)
    see(`${name}: gap after 60 lines, and height of the lines’ font loaded`, [first, await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))])
    const b = await page.locator('#run').boundingBox()
    await page.mouse.move(b.x + 100, b.y + 100)
    for (const every of [16, 33, 100]) {
      let got = 0
      for (let k = 0; k < 10; k++) {
        await page.evaluate(() => { box.scrollTop = 1e7 }); await page.waitForTimeout(150); await page.evaluate(() => add()); await page.waitForTimeout(150)
        await page.evaluate((ms) => { window.timer = setInterval(() => add(), ms) }, every)
        await page.waitForTimeout(100)
        for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -8); await page.waitForTimeout(30) }
        await page.waitForTimeout(500)
        await page.evaluate(() => clearInterval(timer))
        await page.waitForTimeout(150)
        got += await page.evaluate(() => gap() > 2)
      }
      see(`${name}, a line every ${every} ms, five wheel steps of 8 px: of ten tries she got away in`, got)
    }
  }
})
