// Headings, folds and tabs as printed, on a server of their own: where a link arrives, what prints, what a shared name closes.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [headings, folds, tabbed], wrong: [mistake] } = printed('tabs-folds-or-headings')

const whole = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Quince</title>${body}`
const filler = '<div style="height:2000px"></div>'
const named = folds.replaceAll('<details>', '<details name="way">')
const late = tabbed.replace('<script>', '<script type="module">await new Promise((done) => setTimeout(done, 700));')
const pages = {
  '/headings': headings + filler,
  '/folds': whole(filler + folds + filler),
  '/nomargin': whole(filler + folds.replace('scroll-margin-block-start: 8rem', '') + filler),
  '/named': whole(named),
  '/tabs': whole(tabbed + filler),
  '/bare': whole(tabbed.replace(/<script>[\s\S]*<\/script>/, '')),
  '/late': whole(filler + late + filler),
  '/plain': whole(tabbed.replace("setAttribute('hidden', 'until-found')", "setAttribute('hidden', '')") + filler),
  '/wrong': whole(filler + mistake + filler),
}
for (const [path, spain] of [['/onsummary', '<details><summary id="spain">Spain</summary><p>Peel.</p></details>'], ['/onheading', '<details><summary><h2 id="spain">Spain</h2></summary><p>Peel.</p></details>']]) pages[path] = whole(`<a href="#spain">Spain</a>${filler}${spain}${filler}`)
const server = await serve(({ path }) => pages[path] ?? whole(''))

await probe('tabs, folds or headings', async ({ page, engine, expect }) => {
  const go = async (path) => { await page.goto('about:blank'); await page.goto(server.at + path) }
  const open = () => page.$$eval('details', (all) => all.map((d) => d.open))
  const hash = () => page.evaluate(() => location.hash)
  const top = (selector) => page.$eval(selector, (e) => e.getBoundingClientRect().top)
  const inView = (selector) => page.$eval(selector, (e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.top > -1 && r.bottom <= innerHeight })
  const shown = (selectors) => page.evaluate((all) => all.map((s) => { const e = document.querySelector(s); return e.checkVisibility() && e.getBoundingClientRect().height > 0 }), selectors)

  await go('/headings')
  await page.click('a[href="#spain"]')
  expect('headings: the link reaches its passage', [await hash(), await settles(() => inView('#spain'), true)], ['#spain', true])

  await go('/folds')
  await page.click('a[href="#spain"]'); await settles(open, [false, true])
  expect('the link opens its fold, and keeps the title in view', [await open(), await inView('details:nth-of-type(2) summary')], [[false, true], true])
  await page.click('details:nth-of-type(2) summary'); await page.click('a[href="#spain"]'); await page.waitForTimeout(300)
  expect('closed, the same link opens it again', await open(), [false, true])
  await page.click('details:nth-of-type(1) summary')
  expect('separate folds: both stay open', await open(), [true, true])
  await go('/folds#spain')
  expect('arriving with the address', await settles(open, [false, true]), [false, true])
  await go('/folds'); await page.click('details:nth-of-type(1) summary'); await page.reload(); await page.waitForTimeout(500)
  expect('after a reload they are closed', await open(), [false, false])
  await go('/folds#spain'); await settles(open, [false, true]); await page.reload(); await page.waitForTimeout(700)
  if (engine !== 'chromium') expect('a reload with the address opens its fold; Chromium does not always', await open(), [false, true])
  await go('/nomargin'); await page.click('a[href="#spain"]'); await page.waitForTimeout(300)
  expect('without the first line the title is cut off', await top('details:nth-of-type(2) summary') < 0, true)

  await go('/folds')
  await page.emulateMedia({ media: 'print' })
  expect('closed folds print', await shown(['#portugal', '#spain']), [true, true])
  await page.addStyleTag({ content: '@media print { details::details-content { content-visibility: hidden !important } }' })
  expect('and would not, without the second line', await shown(['#portugal', '#spain']), [false, false])
  await page.emulateMedia({ media: 'screen' })

  await go('/named'); await page.click('details:nth-of-type(1) summary'); await page.click('a[href="#spain"]'); await page.waitForTimeout(300)
  expect('a shared name: the link closes yours', await open(), [false, true])

  const chosen = () => page.$$eval('[role=tab]', (all) => all.map((t) => t.getAttribute('aria-selected') === 'true'))
  const panels = () => page.$$eval('[role=tabpanel]', (all) => all.map((p) => p.hidden))
  await go('/tabs')
  expect('tabs: the first panel', [await chosen(), await panels()], [[true, false], [false, 'until-found']])
  expect('the hidden panel is no Tab stop', await page.$$eval('[role=tabpanel]', (all) => all.map((p) => p.tabIndex)), [0, -1])
  await page.click('a[href="#jar"]')
  expect('a link into the other panel shows it', await settles(chosen, [false, true]), [false, true])
  expect('with the passage in view', await inView('#jar'), true)
  await page.click('[role=tab] >> nth=0'); await page.click('a[href="#jar"]')
  expect('and again, the same link', await settles(chosen, [false, true]), [false, true])
  await page.click('[role=tab] >> nth=1'); await page.focus('[role=tab] >> nth=1'); await page.keyboard.press('ArrowRight')
  expect('Right goes round to the first, and shows it', [await chosen(), await panels()], [[true, false], [false, 'until-found']])
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Home'); await page.keyboard.press('End')
  expect('Left, Home, End', await chosen(), [false, true])
  await page.keyboard.press('Home'); await page.emulateMedia({ media: 'print' })
  expect('both panels print', await shown(['#in-paper p', '#jar']), [true, true])
  expect('and take room on the paper', await page.$eval('#in-a-jar', (p) => p.getBoundingClientRect().height > 0), true)
  await page.emulateMedia({ media: 'screen' })
  await go('/plain'); await page.emulateMedia({ media: 'print' })
  expect('a browser that takes until-found for hidden prints both panels too', await shown(['#in-paper p', '#jar']), [true, true])
  await page.emulateMedia({ media: 'screen' })
  await go('/tabs#jar')
  expect('arriving with the address', await settles(chosen, [false, true]), [false, true])
  await page.click('[role=tab] >> nth=0'); await page.reload()
  await page.waitForTimeout(500)
  expect('a reload: the linked panel, and in Chromium the first', await chosen(), engine === 'chromium' ? [true, false] : [false, true])
  await go('/late#jar'); await settles(chosen, [false, true], 4000)
  expect('a script that comes late keeps the linked panel', [await chosen(), await settles(() => inView('#jar'), true)], [[false, true], true])
  await go('/bare'); await page.click('text=In a jar >> nth=-1'); await page.waitForTimeout(200)
  expect('without script both passages show', await shown(['#in-paper p', '#jar']), [true, true])
  await go('/plain'); await page.click('a[href="#jar"]'); await page.waitForTimeout(500)
  expect('with plain hidden the link shows nothing', [await hash(), await chosen(), await shown(['#jar'])], ['#jar', [true, false], [false]])

  await go('/wrong'); await page.click('a[href="#spain"]'); await page.waitForTimeout(500)
  expect('the mistake: the address changes, the title is there, the fold stays closed', [await hash(), await inView('summary'), await open()], ['#spain', true, [false]])
  for (const path of ['/onsummary', '/onheading']) {
    await go(path); await page.click('a'); await page.waitForTimeout(300)
    expect(`an id in the summary (${path.slice(3)}) opens nothing either`, [await hash(), await open()], ['#spain', [false]])
  }
})
server.close()
