// Two follow-ups: the frame's own log (no marks) under the built rule, and a follow() that looks before it scrolls.
import { probe } from './browser.mjs'
import { read, serve } from './tried-news-copy.mjs'

await probe('log: the frame’s log, which has no marks', async ({ page, base, see }) => {
  const last = async () => {
    await page.goto(`${base}/dev/log.html`)
    await page.click('#add')
    await page.evaluate(() => document.fonts.ready)
    return page.evaluate(() => { const ol = [...document.querySelectorAll('ol.log')].at(-1), s = ol.querySelector('li > span'); return { column: getComputedStyle(s).gridColumnStart, start: Math.round(s.getBoundingClientRect().left - ol.getBoundingClientRect().left), tracks: getComputedStyle(ol).gridTemplateColumns } })
  }
  see('today', await last())
  await serve(page)
  see('patched', await last())
})

// The document's script, with one change: follow() notices for itself that the reader has gone up.
const DOC = read('src/components/log.md').match(/```js\n([\s\S]*?)```/)[1]
const OLD = 'const follow = () => { if (atEnd) box.scrollTop = box.scrollHeight; };'
const NEW = `const follow = () => {
  if (box.clientHeight && box.scrollTop < last && box.scrollHeight - box.scrollTop - box.clientHeight >= 2) atEnd = false;
  if (atEnd) { box.scrollTop = box.scrollHeight; if (box.clientHeight) last = box.scrollTop; }
};`
if (!DOC.includes(OLD)) throw new Error('the document’s script has changed')
const script = (id) => `{ ${DOC.replace(OLD, NEW).replace("getElementById('run')", `getElementById('${id}')`)}
  window.box = box; window.add = (n = 1) => { for (let i = 0; i < n; i++) { box.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>Printed a label</span></li>'); follow() } }
  window.gap = () => Math.round(box.scrollHeight - box.scrollTop - box.clientHeight) }`

await probe('log: follow() looks first', async ({ page, base, blank, see, expect }) => {
  await serve(page)
  await blank('<style>#run { block-size: 300px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div>')
  await page.addScriptTag({ content: script('run') })
  await page.evaluate(() => add(60)); await page.waitForTimeout(400)
  const b = await page.locator('#run').boundingBox()
  await page.mouse.move(b.x + 100, b.y + 100)
  for (const every of [16, 33]) {
    let got = 0
    for (let k = 0; k < 10; k++) {
      await page.evaluate(() => { box.scrollTop = 1e7 }); await page.waitForTimeout(150); await page.evaluate(() => add()); await page.waitForTimeout(150)
      await page.evaluate((ms) => { window.timer = setInterval(() => add(), ms) }, every)
      await page.waitForTimeout(100)
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -8); await page.waitForTimeout(30) }
      await page.waitForTimeout(500)
      await page.evaluate(() => clearInterval(timer)); await page.waitForTimeout(150)
      got += await page.evaluate(() => gap() > 2)
    }
    see(`a line every ${every} ms: of ten tries she got away in`, got)
  }
  await page.evaluate(() => { box.scrollTop = 1e7 }); await page.waitForTimeout(150)
  await page.evaluate(() => { add(); box.style.blockSize = '200px' }); await page.waitForTimeout(150)
  expect('a box that shrinks as a line lands: still at the end', await page.evaluate(() => gap() < 2), true)

  await page.goto(`${base}/dev/shell.html`)
  await page.waitForFunction(() => customElements.get('insufferable-shell'))
  await page.addScriptTag({ content: script('print-log') })
  const toggle = page.getByRole('button', { name: /Print log/ })
  const open = async () => { await toggle.click(); await page.locator('#print-log').waitFor(); await page.waitForTimeout(150) }
  const shut = async () => { await toggle.click(); await page.locator('#print-log').waitFor({ state: 'hidden' }) }
  await page.evaluate(() => add(60)); await open()
  const ended = [await page.evaluate(() => gap() < 2)]
  for (let i = 0; i < 4; i++) { await shut(); await page.evaluate(() => add(20)); await open(); ended.push(await page.evaluate(() => gap() < 2)) }
  expect('pane never opened, then closed and opened four times: at the end', ended, [true, true, true, true, true])
  await page.evaluate(() => { box.scrollTop -= 300 }); await page.waitForTimeout(150)
  await shut(); await page.evaluate(() => add(5)); await open()
  expect('gone up, closed and opened: not taken to the end', await page.evaluate(() => gap() > 2), true)
}, { viewport: { width: 1280, height: 600 } })

// dev/page.css has a rule of its own, unlayered, for `time + span`. It beats the kit's on every development page.
const PAGE = (await import('node:fs')).readFileSync(new URL('../../../dev/page.css', import.meta.url), 'utf8')
const RULE = /ol\.log > li > time \+ span \{[^}]*\}/
await probe('log: dev/log.html with the patch, the narrow box', async ({ page, base, see, expect }) => {
  if (!RULE.test(PAGE)) throw new Error('page.css no longer has the rule')
  await serve(page)
  const edges = async () => {
    await page.goto(`${base}/dev/log.html`)
    await page.evaluate(() => document.fonts.ready)
    return page.$$eval('.narrow ol.log > li', (all) => all.map((li) => Math.round(li.querySelector('span').getBoundingClientRect().left - li.getBoundingClientRect().left)))
  }
  const asPatched = await edges()
  see('with the patch, where each line’s words start', asPatched)
  expect('as the plan leaves it: one edge', new Set(asPatched).size === 1, false)
  await page.route('**/dev/page.css', (r) => r.fulfill({ contentType: 'text/css', body: PAGE.replace(RULE, '') }))
  const without = await edges()
  see('the same with page.css’s rule taken out', without)
  expect('one edge', new Set(without).size, 1)
  await page.click('#add')
  see('the frame’s log then starts its words at', await page.evaluate(() => { const ol = [...document.querySelectorAll('ol.log')].at(-1), s = ol.querySelector('span'); return Math.round(s.getBoundingClientRect().left - ol.getBoundingClientRect().left) }))
})
