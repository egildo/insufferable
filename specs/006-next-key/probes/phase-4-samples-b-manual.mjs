// manual.md sections 2 to 5: each code block, cut out, used.
import { probe } from './browser.mjs'
import { blocks, fences, tag } from './phase-4-samples-b-lib.mjs'
await probe('manual 2-5', async ({ page, blank, see, expect }) => {
  const css = fences('manual.md', 'css'), js = fences('manual.md', 'js')
  await page.emulateMedia({ colorScheme: 'light' })
  await blank(`<style>${css[0]}</style><body><p>p</p><aside class="pane">a</aside>`)
  see('section 2 css, page and aside', await page.evaluate(() => [...document.querySelectorAll('html, aside, p')].map((e) => e.tagName + ' ' + getComputedStyle(e).colorScheme)))
  // section 4: the controlled listener, on the tabs sample renamed to what it listens for
  const tabs = blocks('tabs')[0].replace('<insufferable-tabs ', '<insufferable-tabs id="views" ')
  await blank(`<body>${tabs}${tag(['tabs'])}<script type="module">${js[0].replace("'insufferable/commands.js'", "'/dist/commands.js'")}
    var state = {}; function render() { window.asked = state.view; if (!window.hold) for (const t of document.querySelectorAll('[role=tab]')) t.setAttribute('aria-selected', String(t.getAttribute('aria-controls') === state.view)) }</script>`)
  await page.waitForLoadState('load'); await page.waitForTimeout(200)
  await page.getByRole('tab', { name: 'Pear' }).click()
  expect('section 4: the app renders', await page.evaluate(() => [window.asked, document.getElementById('pear').hidden]), ['pear', false])
  await page.evaluate(() => { window.hold = true }); await page.getByRole('tab', { name: 'Apple' }).click()
  expect('  cancelled and not rendered: nothing moves', await page.evaluate(() => [window.asked, document.getElementById('pear').hidden]), ['apple', false])
  // section 5: copy
  const copy = fences('manual.md', 'js')[1]
  await blank(`<body><p id="t">quince</p><button type="button">Copy</button><p role="status"></p><script type="module">${copy}
    document.querySelector('button').onclick = () => copy(document.getElementById('t'), document.querySelector('[role=status]'))</script>`)
  await page.getByRole('button').click(); await page.waitForTimeout(300)
  see('section 5 copy', await page.evaluate(() => [document.querySelector('[role=status]').textContent, String(getSelection())]))
  await blank('<body><p>x</p>')
  see('addDays', await page.evaluate(async () => { const { addDays } = await import('/dist/dates.js'); return [addDays('2026-12-31', 1), addDays('soon', 1), addDays('2026-03-28', 1)] }))
}, { engines: (process.env.E || 'chromium,firefox,webkit').split(',') })
