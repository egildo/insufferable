// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Three follow-ups on recipes/what-else.html: keys after a press on a disabled item, WebKit's Option+Tab, and what an
// open popover of links lies over once the focus has left it. Run: node specs/006-next-key/probes/recipe-what-else-after.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const path = '/specs/006-next-key/recipes/what-else.html'
// The page has since gained lines that repair what is seen here. They are taken out again, so this shows the kit as shipped.
const shipped = () => {
  const now = readFileSync(new URL('../recipes/what-else.html', import.meta.url), 'utf8')
  const was = now.replace(/\/\/ Until the menu does these itself\.[\s\S]*?(?=\/\/ Runs `done`)/, '').replace('if (!button) return\n', "if (!button || button.ariaDisabled === 'true') return\n")
  if (was.includes('hidePopover') || !was.includes("ariaDisabled === 'true'")) throw new Error('the page has changed: these lines are no longer found')
  return was
}
const focused = (page) => page.evaluate(() => {
  const at = document.activeElement
  return !at || at === document.body ? 'body' : `${at.localName} "${(at.getAttribute('aria-label') || at.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)}"`
})
const press = async (page, key) => { await page.keyboard.press(key); await page.waitForTimeout(200) }
const load = async (page, base) => { await page.unrouteAll(); await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body: shipped() })); await page.goto(`${base}${path}`); await page.waitForFunction(() => customElements.get('insufferable-menu')) }

await probe('after a press on the disabled item', async ({ page, base, see }) => {
  for (const key of ['ArrowDown', 'Tab', 'Escape']) {
    await load(page, base); await page.click('[commandfor="m-ada"]'); await page.waitForTimeout(200)
    await page.click('#m-ada button[disabled]', { force: true }); await page.waitForTimeout(200)
    await press(page, key)
    see(key, { open: await page.$eval('#m-ada', (m) => m.matches(':popover-open')), focus: await focused(page) })
  }
})

await probe('Option+Tab, a plain link and the popover', async ({ page, base, blank, see }) => {
  await blank('<button>One</button><p><a href="#x">A plain link</a></p>')
  await page.focus('button'); await press(page, 'Alt+Tab'); see('control', await focused(page))
  await load(page, base); await page.focus('[commandfor="pages"]'); await press(page, 'Enter'); await press(page, 'Alt+Tab'); see('popover', await focused(page))
}, { engines: ['webkit'] })

await probe('the popover left open', async ({ page, base, see, engine }) => {
  await load(page, base); await page.focus('[commandfor="pages"]'); await press(page, 'Enter')
  await page.focus('details summary')
  see('the focus is on the summary below; what is on top of it', await page.evaluate(() => {
    const r = document.querySelector('details summary').getBoundingClientRect(), top = document.elementFromPoint(r.left + 20, r.top + r.height / 2)
    return { open: document.getElementById('pages').matches(':popover-open'), covered: !!top.closest('#pages') }
  }))
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${engine}-popover-left-open.png` })
}, { viewport: { width: 390, height: 800 } })

await probe('the question names the order', async ({ page, base, expect }) => {
  await load(page, base); await page.click('[commandfor="m-bruno"]'); await page.waitForTimeout(200)
  await page.click('#m-bruno [data-does="Delete"]'); await page.waitForTimeout(200)
  expect('title', await page.textContent('#ask-title'), "Delete Bruno's order?")
  await page.click('#ask button[value="delete"]'); await page.waitForTimeout(200)
  expect('status', await page.textContent('#said'), "Delete: Bruno's order would go now. This page keeps it.")
})
