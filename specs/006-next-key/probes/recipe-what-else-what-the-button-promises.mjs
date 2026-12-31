// What a button with an arrow promises: the same four links as a list in a popover, as menuitem links in the kit's menu, and as
// buttons that set location; the opener as Chromium's full tree has it; and a letter that works only while its part has the focus.
import { probe } from './browser.mjs'

const urls = ['/dev/menu.html', '/dev/kbd.html', '/dev/popover.html', '#here']
const names = ['Menu', 'Kbd', 'Popover', 'Here']
const opener = (extra = '') => `<button id="o" commandfor="m" command="toggle-popover" ${extra}>More</button>`
const tail = '<p style="margin-top:600px"><h2 id="here">Here</h2><p style="height:900px">end'
const forms = {
  list: `${opener()}<nav popover id="m" aria-label="Pages"><ul>${urls.map((u, i) => `<li><a href="${u}">${names[i]}</a></li>`).join('')}</ul></nav>`,
  menuLinks: `${opener()}<insufferable-menu popover id="m">${urls.map((u, i) => `<a role="menuitem" href="${u}">${names[i]}</a>`).join('')}</insufferable-menu>`,
  menuButtons: `${opener()}<insufferable-menu popover id="m">${urls.map((u, i) => `<button onclick="location='${u}'">${names[i]}</button>`).join('')}</insufferable-menu>`,
}
// The control: one button among the links.
const mixed = forms.menuLinks.replace('>Kbd</a>', '>Kbd</a><button>Only button</button>')
const script = '<script type="module" src="/dist/components/menu.js"></script>'

const focused = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.textContent.trim())
const isOpen = (page) => page.evaluate(() => document.querySelector('#m').matches(':popover-open'))

async function load({ page, blank }, html, js = true) {
  await blank(html + tail + (js ? script : ''))
  if (js && html.includes('insufferable-menu')) await page.waitForFunction(() => customElements.get('insufferable-menu'))
}
async function walk(t, html) {
  const { page, engine } = t
  await load(t, html)
  await page.click('#o')
  await page.waitForTimeout(200) // the menu moves focus on toggle, which comes after the click
  const landed = await focused(page)
  const tree = await t.ax('#m')
  // WebKit on a Mac gives links and buttons to Option+Tab, not Tab.
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  if (landed === 'More' || landed === 'body') await page.keyboard.press(tab)
  const from = await focused(page)
  await page.keyboard.press('ArrowDown')
  const down = await focused(page)
  await page.keyboard.press(tab)
  return { landed, tree, from, down, tabbed: await focused(page), openAfterTab: await isOpen(page) }
}
async function modified(t, html) {
  const { page } = t
  await load(t, html)
  await page.click('#o')
  const next = page.context().waitForEvent('page', { timeout: 2500 }).then(async (p) => { await p.close(); return true }, () => false)
  await page.locator('#m').getByText('Menu', { exact: true }).click({ modifiers: ['ControlOrMeta'] })
  return { newTab: await next }
}
async function heading(t, html) {
  const { page } = t
  await load(t, html)
  await page.click('#o')
  await page.locator('#m').getByText('Here', { exact: true }).click()
  await page.waitForTimeout(200)
  return { hash: await page.evaluate(() => location.hash), stillOpen: await isOpen(page) }
}

await probe('four links, three ways', async (t) => {
  const { page, see, expect } = t
  for (const [name, html] of Object.entries(forms)) {
    const w = await walk(t, html)
    see(`${name}: tree`, '\n' + w.tree)
    see(`${name}: keys`, { landed: w.landed, from: w.from, down: w.down, tabbed: w.tabbed, openAfterTab: w.openAfterTab })
    expect(`${name}: Down moves focus`, w.down !== w.from, name === 'menuButtons')
    expect(`${name}: still open after Tab`, w.openAfterTab, name !== 'menuButtons')
    // Playwright's Firefox reports no new page for a modified click, on the plain list too: nothing is learnt there.
    if (t.engine !== 'firefox') expect(`${name}: modified click opens a tab`, (await modified(t, html)).newTab, name !== 'menuButtons')
    const h = await heading(t, html)
    expect(`${name}: went to the heading`, h.hash, '#here')
    expect(`${name}: still open over the heading`, h.stillOpen, name !== 'menuButtons')
  }

  // links only: opening by Down on the opener lands nowhere; with one button among them it lands there and cannot leave by arrows
  for (const [name, html, want] of [['links only', forms.menuLinks, 'More'], ['one button among links', mixed, 'Only button']]) {
    await load(t, html)
    await page.focus('#o')
    await page.keyboard.press('ArrowDown')
    await page.waitForTimeout(100)
    expect(`${name}: focus after Down on the opener`, await focused(page), want)
    await page.keyboard.press('ArrowDown')
    expect(`${name}: focus after a second Down`, await focused(page), want)
  }

  for (const [name, html] of Object.entries(forms)) {
    await load(t, html, false)
    await page.click('#o')
    const opened = await isOpen(page)
    const tree = await t.ax('#m')
    await page.locator('#m').getByText('Here', { exact: true }).click()
    see(`${name} without the script`, { opened, hash: await page.evaluate(() => location.hash), tree })
  }
}, { viewport: { width: 700, height: 600 } })

// With JavaScript off altogether, so an onclick attribute is gone too.
await probe('without JavaScript', async (t) => {
  const { page, expect } = t
  for (const [name, html] of Object.entries(forms)) {
    await t.blank(html + tail)
    await page.click('#o')
    await page.locator('#m').getByText('Here', { exact: true }).click()
    expect(`${name}: the link to the heading works`, new URL(page.url()).hash === '#here', name !== 'menuButtons')
  }
}, { javaScriptEnabled: false })

await probe('the opener in Chromium\'s full tree (not a screen reader)', async (t) => {
  const { page, see, expect } = t
  const cdp = await page.context().newCDPSession(page)
  const read = async () => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const node = nodes.find((n) => n.role?.value === 'button' && n.name?.value === 'More')
    return Object.fromEntries((node.properties ?? []).filter((p) => ['hasPopup', 'expanded', 'details'].includes(p.name)).map((p) => [p.name, p.value.value ?? 'present']))
  }
  for (const [label, extra] of [['as the kit writes it', ''], ['with aria-haspopup="menu" by hand', 'aria-haspopup="menu"']]) {
    await load(t, forms.menuButtons.replace(opener(), opener(extra)))
    const shut = await read()
    await page.click('#o')
    const open = await read()
    see(label, { shut, open })
    expect(`${label}: hasPopup`, open.hasPopup ?? null, extra ? 'menu' : null)
    expect(`${label}: expanded shut, open`, [shut.expanded, open.expanded], [false, true])
  }
}, { engines: ['chromium'] })

// The smallest listener: "h" works only while its part has the focus, and never in a field.
await probe('a letter that works only in its part', async (t) => {
  const { page, blank, expect } = t
  await blank(`<div id="part" tabindex="-1"><button>Row</button><input aria-label="Note"></div><button>Outside</button><output id="n">0</output><output id="naive">0</output>
  <script>
  const part = document.querySelector('#part'), bump = (id) => { const o = document.getElementById(id); o.textContent = +o.textContent + 1 }
  part.addEventListener('keydown', (e) => {
    if (e.key !== 'h' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])')) return
    e.preventDefault(); bump('n')
  })
  addEventListener('keydown', (e) => { if (e.key === 'h') bump('naive') }) // the control: a page-wide letter with no guard
  </script>`, { css: false })
  const count = () => page.evaluate(() => [+n.textContent, +naive.textContent])
  await page.focus('text=Row'); await page.keyboard.press('h')
  expect('on a button in the part: [guarded, page-wide]', await count(), [1, 1])
  await page.focus('input'); await page.keyboard.press('h')
  expect('typing in the field', [await count(), await page.inputValue('input')], [[1, 2], 'h'])
  await page.focus('text=Outside'); await page.keyboard.press('h')
  expect('outside the part', await count(), [1, 3])
  await page.evaluate(() => document.querySelector('#part button').dispatchEvent(new KeyboardEvent('keydown', { key: 'h', isComposing: true, bubbles: true })))
  expect('a simulated key during composition', await count(), [1, 4])
})
