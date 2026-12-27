// The specimen's print log: following the end, two thresholds, the keyboard, and Chromium's tree. node <this file>
import { probe } from './browser.mjs'
const page_ = '/specs/006-next-key/recipes/tell-me-what-happened.html'

// One trial: fill the log, put the reader somewhere, let something arrive, say what moved.
const trial = ({ threshold, up, what }) => {
  const box = document.querySelector('#run-log'), list = box.querySelector('ol')
  const line = (text) => `<li><time datetime="10:00">10:00</time> <small class="status ok">Done</small> <span>${text}</span></li>`
  list.innerHTML = Array.from({ length: 30 }, (_, i) => line(`Label ${i} printed`)).join('')
  const arrive = () => {
    const end = box.scrollHeight - box.scrollTop - box.clientHeight < threshold
    if (what === 'line') list.insertAdjacentHTML('beforeend', line('New'))
    if (what === 'tall') list.insertAdjacentHTML('beforeend', line('New<br>two<br>three<br>four'))
    if (what === 'words') list.lastElementChild.querySelector('span').append(' and some more words that wrap onto further lines of the box, and more again')
    if (end) box.scrollTop = box.scrollHeight
  }
  const rest = () => box.scrollHeight - box.scrollTop - box.clientHeight
  const gap = () => Math.abs(list.lastElementChild.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom)
  box.scrollTop = box.scrollHeight
  const atEndRest = rest()
  arrive()
  const follows = gap() < 2
  box.scrollTop = box.scrollHeight - box.clientHeight - up
  const read = list.children[list.children.length - 4], y = read.getBoundingClientRect().top
  arrive()
  const moved = Math.round(y - read.getBoundingClientRect().top)
  box.scrollTop = box.scrollHeight; arrive()
  return { follows, moved, again: gap() < 2, atEndRest }
}

for (const dpr of [1, 1.5]) await probe(`following the end, deviceScaleFactor ${dpr}`, async ({ page, base, see, expect }) => {
  await page.goto(base + page_)
  for (const threshold of [2, 32]) for (const what of ['line', 'tall', 'words']) for (const up of [100, 20]) {
    const got = await page.evaluate(trial, { threshold, up, what })
    see(`threshold ${threshold}, ${what}, up ${up}`, got)
    expect('  follows at the end, and again', [got.follows, got.again], [true, true])
    // 32 px takes a reader 20 px up for one at the end: the case that must move
    expect('  reader moved', got.moved !== 0, threshold === 32 && up === 20)
  }
}, { deviceScaleFactor: dpr })

await probe('the real print run, and by wheel', async ({ page, base, see, expect }) => {
  await page.clock.install()
  await page.goto(base + page_)
  await page.click('#print'); await page.clock.runFor(6500)
  const rest = () => page.locator('#run-log').evaluate((b) => b.scrollHeight - b.scrollTop - b.clientHeight)
  expect('the run ends at the end', await rest() < 2, true)
  await page.locator('#run-log').hover()
  await page.mouse.wheel(0, -100); await page.waitForTimeout(500)
  const top = await page.locator('#run-log').evaluate((b) => b.scrollTop)
  await page.click('#print'); await page.clock.runFor(1500)
  expect('wheeled up: stays', await page.locator('#run-log').evaluate((b) => b.scrollTop), top)
  await page.locator('#run-log').hover()
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(500) }
  see('rest after wheeling to the end', await rest())
  await page.clock.runFor(1500)
  expect('follows again', await rest() < 2, true)
})

await probe('the log by keyboard alone', async ({ page, base, engine, see, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const tabindex of [true, false]) {
    await page.goto(base + page_)
    await page.evaluate(trial, { threshold: 2, up: 0, what: 'line' })
    if (!tabindex) await page.locator('#run-log').evaluate((b) => b.removeAttribute('tabindex'))
    await page.focus('#print'); await page.keyboard.press(tab)
    const reached = await page.evaluate(() => document.activeElement.id === 'run-log')
    const before = await page.locator('#run-log').evaluate((b) => (b.scrollTop = b.scrollHeight, b.scrollTop))
    // PageUp, not ArrowUp: WebKit under Playwright does not move a plain scroller on the arrows
    await page.keyboard.press('PageUp')
    await page.waitForTimeout(600)
    const scrolls = reached && await page.locator('#run-log').evaluate((b) => b.scrollTop) < before
    see(`${tabindex ? 'with' : 'without'} tabindex="0"`, { reached, scrolls })
    if (tabindex) expect('  reached and scrolled', [reached, scrolls], [true, true])
  }
})

await probe('the tree of the log', async ({ page, base, expect }) => {
  await page.goto(base + page_)
  await page.evaluate(trial, { threshold: 2, up: 0, what: 'line' })
  const cdp = await page.context().newCDPSession(page)
  const roles = async () => {
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#run-log' })
    const { nodes } = await cdp.send('Accessibility.queryAXTree', { nodeId })
    const kept = nodes.filter((n) => !n.ignored && ['log', 'list', 'listitem'].includes(n.role.value))
    return { roles: [...new Set(kept.map((n) => n.role.value))], name: kept.find((n) => n.role.value === 'log')?.name?.value }
  }
  expect('role="log" around the list', await roles(), { roles: ['log', 'list', 'listitem'], name: 'Print run' })
  await page.evaluate(() => { const b = document.querySelector('#run-log'); b.removeAttribute('role'); b.removeAttribute('aria-label'); b.querySelector('ol').setAttribute('role', 'log') })
  expect('control: role="log" on the ol', (await roles()).roles.includes('list'), false)
}, { engines: ['chromium'] })
