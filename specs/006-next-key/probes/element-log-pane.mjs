// The recipe's following of the end, taken into the shell's Print log, where the pane is the box that scrolls.
import { probe } from './browser.mjs'

const state = () => {
  const pane = document.getElementById('print-log'), head = pane.querySelector('header'), line = pane.querySelector('li:nth-child(20)')
  return { top: Math.round(pane.scrollTop), gap: Math.round(pane.scrollHeight - pane.scrollTop - pane.clientHeight), headSeen: head.getBoundingClientRect().bottom > pane.getBoundingClientRect().top, line20: line && Math.round(line.getBoundingClientRect().top), inHeader: head.querySelectorAll('li').length }
}
// The recipe's first and third lines, with the pane as `run`. `follow: false` is the control.
const add = ([n, follow, recipeAppend]) => {
  const run = document.getElementById('print-log')
  for (let i = 0; i < n; i++) {
    const atEnd = run.scrollHeight - run.scrollTop - run.clientHeight < 2
    const item = document.createElement('li')
    item.innerHTML = '<time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>Printed a label</span>'
    ;(recipeAppend ? run.firstElementChild : run.querySelector('ol')).append(item)
    if (follow && atEnd) run.scrollTop = run.scrollHeight
  }
}

await probe('log: following the end in a pane', async ({ page, base, see, expect }) => {
  const open = async () => {
    await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => customElements.get('insufferable-shell'))
    await page.getByRole('button', { name: /Print log/ }).click()
    await page.locator('#print-log').waitFor()
  }
  const now = () => page.evaluate(state)

  await open()
  await page.evaluate(add, [1, true, true])
  expect('the recipe\'s own append, unchanged, puts the line in the header', (await now()).inHeader, 1)

  await open()
  await page.evaluate(add, [60, false])
  see('control, no script', await now())
  expect('control: without the lines the end is not followed', (await now()).gap > 2, true)

  await open()
  await page.evaluate(add, [60, true])
  see('followed', await now())
  expect('at the end', (await now()).gap < 2, true)
  expect('the pane\'s head has scrolled away', (await now()).headSeen, false)

  await page.evaluate(() => { document.getElementById('print-log').scrollTop -= 100 })
  const held = await now()
  await page.evaluate(add, [5, true])
  const after = await now()
  see('gone up, then 5 lines', [held, after])
  expect('the place holds', [after.top, after.line20], [held.top, held.line20])

  await page.evaluate(() => { document.getElementById('print-log').scrollTop = 1e6 })
  await page.evaluate(add, [5, true])
  expect('back at the end, following resumes', (await now()).gap < 2, true)

  const toggle = page.getByRole('button', { name: /Print log/ })
  await toggle.click()
  await page.locator('#print-log').waitFor({ state: 'hidden' })
  await page.evaluate(add, [20, true])
  await toggle.click()
  await page.locator('#print-log').waitFor()
  see('closed, 20 lines, opened again', await now())
  expect('after being closed the reader is left behind the end', (await now()).gap > 2, true)

  // The role on a box inside the pane; the pane stays the thing that scrolls.
  await page.evaluate(() => {
    const ol = document.querySelector('#print-log ol'), box = document.createElement('div')
    box.setAttribute('role', 'log'); box.setAttribute('aria-live', 'off'); box.setAttribute('aria-labelledby', 'print-log-title')
    ol.before(box); box.append(ol)
  })
  const tree = await page.locator('#print-log').ariaSnapshot()
  see('tree', tree.split('\n').slice(0, 6).join(' | '))
  expect('log inside complementary, list inside log', /complementary[\s\S]*\n  - log[\s\S]*\n    - list:/.test(tree), true)
}, { viewport: { width: 1280, height: 600 } })
