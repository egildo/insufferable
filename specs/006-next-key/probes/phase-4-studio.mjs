// The studio journey on dev/studio.html: tree, tabs, conflict, splitters, narrow.
import { probe } from './browser.mjs'
const widths = (page) => page.evaluate(() => { const r = document.getElementById('studio').shadowRoot; return Object.fromEntries([...r.querySelectorAll('insufferable-shell > .pane')].map((p) => [p.id, Math.round(p.getBoundingClientRect().width)])) })
const act = (page) => page.evaluate(() => { const a = document.getElementById('studio').shadowRoot.activeElement; return a ? `${a.localName}#${a.id} ${a.getAttribute('aria-label') ?? ''} ${a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}` : null })
const inView = (page, sel) => page.evaluate((sel) => { const r = document.getElementById('studio').shadowRoot; return [...r.querySelectorAll(sel)].map((b) => { const p = b.closest('.pane'), x = p.getBoundingClientRect(), y = b.getBoundingClientRect(); return `${b.getAttribute('aria-label') ?? b.textContent.trim()}: ${Math.round(y.left - x.left)}..${Math.round(y.right - x.left)} of ${p.clientWidth}${y.right > x.left + p.clientWidth + 1 ? ' CUT' : ''}` }) }, sel)

await probe('studio 1280', async ({ page, base, see, expect, ax }) => {
  await page.goto(`${base}/dev/studio.html`)
  await page.waitForSelector('insufferable-splitter[role=separator]')
  see('widths', await widths(page))
  // tree
  const sel = page.locator('li[aria-selected=true] > span')
  await sel.click()
  see('after click focus', await act(page))
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown')
  see('focus after 2 down', await act(page))
  expect('selected count', await page.locator('li[aria-selected=true]').count(), 1)
  see('tree ax head', (await ax('insufferable-tree')).split('\n').slice(0, 14).join(' / '))
  // names and descriptions
  for (const f of ['#amount', '#size', '#weight', '#ink']) see(f, await page.locator(f).evaluate((e) => `${e.labels[0]?.textContent} desc=${e.getAttribute('aria-describedby')}`))
  see('conflict ax', await ax('#values, #rules .properties'))
  // keep mine
  await page.getByRole('button', { name: 'Keep mine' }).press('Enter')
  expect('keep: value', await page.locator('#amount').inputValue(), '130,72 €')
  see('keep: focus', await act(page))
  expect('keep: described', await page.locator('#amount').getAttribute('aria-describedby'), null)
  await page.reload(); await page.waitForSelector('insufferable-splitter[role=separator]')
  await page.getByRole('button', { name: 'Take theirs' }).press('Enter')
  expect('take: value', await page.locator('#amount').inputValue(), '131,04 €')
  // splitter keys
  for (const id of ['structure', 'styles']) {
    const s = page.locator(`insufferable-splitter[aria-controls=${id}]`)
    see(`${id} splitter ax`, await ax(`insufferable-splitter[aria-controls=${id}]`))
    await s.focus(); await page.keyboard.press('Home')
    see(`${id} least`, { w: (await widths(page))[id], v: await s.getAttribute('aria-valuenow') })
    see(`${id} controls at least`, await inView(page, `#${id} button`))
    see(`${id} overflow`, await page.locator(`#${id}`).evaluate((p) => `${p.scrollWidth}/${p.clientWidth}`))
  }
  // close by the pane's own button, open another, return
  await page.getByRole('button', { name: 'Close Styles' }).press('Enter')
  see('after close focus', await act(page))
  expect('styles hidden', await page.locator('#styles').evaluate((p) => p.hidden), true)
  expect('styles splitter hidden', await page.locator('insufferable-splitter[aria-controls=styles]').evaluate((p) => p.hidden), true)
  await page.locator('button[aria-controls=source]').press('Enter')
  see('source open', await widths(page))
  await page.locator('button[aria-controls=styles]').press('Enter')
  see('styles back', await widths(page))
  see('value back', await page.locator('#amount').inputValue())
  // pointer drag to least and beyond
  const s = page.locator('insufferable-splitter[aria-controls=structure]')
  await s.focus(); await page.keyboard.press('End')
  see('structure at End', await widths(page))
  const b = await s.boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + 200); await page.mouse.down(); await page.mouse.move(2, b.y + 200, { steps: 5 }); await page.mouse.up()
  see('dragged left to least', { w: (await widths(page)).structure, v: await s.getAttribute('aria-valuenow'), focus: await act(page) })
  await s.focus(); await page.keyboard.press('Enter'); see('enter at least restores', (await widths(page)).structure)
}, { engines: process.argv[2]?.split(',') ?? ['chromium'], viewport: { width: 1280, height: 800 } })
