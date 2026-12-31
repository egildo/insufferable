// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The specimen recipes/what-else.html, opened as it is, in three engines. Needs dist/ as built.
// Run: [SHOTS=/some/folder] node specs/006-next-key/probes/recipe-what-else-trial.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const here = new URL('../', import.meta.url)
const path = '/specs/006-next-key/recipes/what-else.html'
// The page has since gained lines that repair what is seen here. They are taken out again, so this shows the kit as shipped.
const shipped = () => {
  const now = readFileSync(new URL('../recipes/what-else.html', import.meta.url), 'utf8')
  const was = now.replace(/\/\/ Until the menu does these itself\.[\s\S]*?(?=\/\/ Runs `done`)/, '').replace('if (!button) return\n', "if (!button || button.ariaDisabled === 'true') return\n")
  if (was.includes('hidePopover') || !was.includes("ariaDisabled === 'true'")) throw new Error('the page has changed: these lines are no longer found')
  return was
}
/** Serves a file with some of its text replaced, and stops if the text is no longer there. */
const alter = async (page, url, glob, type, pairs) => {
  let code = glob.endsWith(path) ? shipped() : readFileSync(url, 'utf8')
  for (const [from, to] of pairs) {
    if (!code.includes(from)) throw new Error(`${url.pathname} no longer holds ${from}`)
    code = code.replace(from, to)
  }
  await page.route(glob, (route) => route.fulfill({ contentType: type, body: code }))
}
const wait = (page, ms = 200) => page.waitForTimeout(ms)
const focused = (page) => page.evaluate(() => {
  const at = document.activeElement
  if (!at || at === document.body) return 'body'
  return `${at.localName} "${(at.getAttribute('aria-label') || at.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)}"`
})
const state = async (page, id) => ({ open: await page.evaluate((id) => { const el = document.getElementById(id); return el.open ?? el.matches(':popover-open') }, id), focus: await focused(page) })
const details = (page) => page.evaluate(() => document.querySelector('details').open)
const said = (page) => page.textContent('#said')
const opener = '[commandfor="m-ada"]'
const item = (does) => `#m-ada [data-does="${does}"]`
const gone = '#m-ada button[disabled]'
const served = new WeakSet()
/** Once for each page, and first, so that a later alteration wins. */
const asShipped = async (page) => {
  if (served.has(page)) return
  served.add(page)
  await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body: shipped() }))
}
const load = async (page, base) => {
  await asShipped(page)
  await page.goto(`${base}${path}`)
  await page.waitForFunction(() => ['menu', 'combobox'].every((n) => customElements.get(`insufferable-${n}`)))
}
const press = async (page, key) => { await page.keyboard.press(key); await wait(page) }
const byKey = async (page, key = 'ArrowDown') => { await page.focus(opener); await press(page, key) }
const byClick = async (page) => { await page.click(opener); await wait(page) }

await probe('the menu button', async ({ page, base, see, expect }) => {
  await load(page, base)
  for (const how of ['Enter', 'Space', 'ArrowDown', 'ArrowUp', 'click']) {
    await load(page, base)
    if (how === 'click') await byClick(page); else await byKey(page, how)
    see(`opened by ${how}`, await state(page, 'm-ada'))
  }
  await load(page, base); await byKey(page)
  const walk = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'End', 'Home']) { await page.keyboard.press(key); walk.push(`${key}: ${await focused(page)}`) }
  see('from Duplicate', walk)
  for (const by of ['keys', 'pointer']) {
    for (const leave of ['Escape', 'Tab', 'Shift+Tab', 'click outside']) {
      await load(page, base)
      if (by === 'keys') await byKey(page, 'Enter'); else await byClick(page)
      if (leave === 'click outside') await page.click('h1'); else await page.keyboard.press(leave)
      await wait(page)
      see(`opened by ${by}, then ${leave}`, await state(page, 'm-ada'))
    }
  }
})

await probe('the unavailable items', async ({ page, base, see, expect }) => {
  await load(page, base); await byKey(page)
  const reached = []
  for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowDown'); reached.push(await focused(page)) }
  expect('the arrows reach an unavailable item', reached.some((f) => /Split|reminder/.test(f)), false)
  for (const [name, target] of [['disabled', gone], ['aria-disabled', item('Send a reminder')]]) {
    await load(page, base); await byClick(page)
    await page.click(target, { force: true }); await wait(page)
    see(`click on ${name}`, { ...(await state(page, 'm-ada')), said: await said(page) })
    await press(page, 'Enter')
    see(`Enter after that click`, { ...(await state(page, 'm-ada')), said: await said(page) })
    await load(page, base); await byKey(page)
    await page.focus(target).catch(() => {})
    const took = await focused(page)
    await press(page, 'Enter')
    see(`${name}, focus() then Enter`, { took, ...(await state(page, 'm-ada')), said: await said(page) })
  }
  await load(page, base); await byClick(page); await page.click(item('Duplicate')); await wait(page)
  expect('control: a working item', [await said(page), (await state(page, 'm-ada')).open], ["Duplicate: Ada's order.", false])
  await alter(page, new URL('recipes/what-else.html', here), `**${path}`, 'text/html', [["|| button.ariaDisabled === 'true'", '']])
  await load(page, base); await byClick(page); await page.click(item('Send a reminder'), { force: true }); await wait(page)
  expect('control: without the app\'s refusal, the aria-disabled item', [await said(page), (await state(page, 'm-ada')).open], ["Send a reminder: Ada's order.", true])
  await page.unroute(`**${path}`)
})

for (const first of [false, true]) {
  await probe(`Delete, ${first ? 'menu closing first' : 'as shipped'}`, async ({ page, base, see, expect, engine }) => {
    if (first) await alter(page, new URL('../../../dist/components/menu.js', import.meta.url), '**/dist/components/menu.js', 'text/javascript',
      [["this.addEventListener('click', this.#onClick)", "this.addEventListener('click', this.#onClick, true)"], ['setTimeout(() => this.#open && this.hidePopover())', 'this.#open && this.hidePopover()']])
    for (const how of ['Enter', 'click']) {
      for (const end of ['Escape', 'Keep it', 'Delete']) {
        await load(page, base)
        if (how === 'click') { await byClick(page); await page.click(item('Delete')) } else { await byKey(page); await page.focus(item('Delete')); await page.keyboard.press('Enter') }
        await wait(page)
        const inside = await focused(page)
        if (end === 'Escape') await page.keyboard.press('Escape'); else await page.click(`#ask button:text-is("${end}")`)
        await wait(page)
        see(`by ${how}, in the dialog on ${inside}, then ${end}`, { focus: await focused(page), said: await said(page) })
        if (end === 'Escape') expect('focus after Escape', await focused(page), first && !(engine === 'webkit' && how === 'click') ? 'button "Actions for Ada\'s order"' : 'body') // WebKit does not focus a pressed button
      }
    }
  })
}

await probe('P, heard in the row only', async ({ page, base, see, expect }) => {
  await load(page, base); await page.focus(opener); await press(page, 'p')
  expect('on the row\'s button', await said(page), "Mark as paid: Ada's order.")
  await load(page, base); await byKey(page); await press(page, 'p')
  see('in the open menu', { ...(await state(page, 'm-ada')), said: await said(page) })
  await load(page, base); await page.focus('button[data-does="Print"]'); await press(page, 'p')
  expect('control: outside the table', await said(page), '')
  await page.focus(opener); await press(page, 'Control+p')
  see('Control+P on the row\'s button', await said(page))
})

await probe('links: popover and details', async ({ page, base, see, expect, engine, blank }) => {
  const walk = async (keys) => { const out = []; for (const key of keys) { await press(page, key); out.push(`${key}: ${await focused(page)}`) } return out }
  await blank('<button>One</button><p><a href="#x">A plain link</a></p><button>Two</button>')
  await page.focus('button'); see('control, a plain link: Tab', await walk(['Tab']))
  for (const [name, button, id] of [['popover', '[commandfor="pages"]', 'pages'], ['details', 'details summary', null]]) {
    const is = async () => id ? (await state(page, id)).open : details(page)
    for (const open of ['Enter', 'Space', 'ArrowDown', 'ArrowUp', 'click']) {
      await load(page, base)
      if (open === 'click') await page.click(button); else { await page.focus(button); await page.keyboard.press(open) }
      await wait(page)
      see(`${name}, ${open} on the button`, { open: await is(), focus: await focused(page) })
    }
    await load(page, base); await page.focus(button); await press(page, 'Enter')
    see(`${name}: Tab x4`, await walk(['Tab', 'Tab', 'Tab', 'Tab']))
    see(`${name}: after the walk, open`, await is())
    await load(page, base); await page.focus(button); await press(page, 'Enter'); await press(page, 'Shift+Tab')
    see(`${name}: Shift+Tab from the button`, { open: await is(), focus: await focused(page) })
    await load(page, base); await page.focus(button); await press(page, 'Enter')
    const link = page.locator(id ? '#pages a' : 'details nav a').first()
    await link.focus()
    const before = await focused(page)
    for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'Home', 'End']) { await press(page, key); expect(`${name}: ${key} leaves the focus`, await focused(page), before) }
    await press(page, 'Escape')
    see(`${name}: Escape from a link`, { open: await is(), focus: await focused(page) })
    await load(page, base); await page.click(button); await wait(page); await page.click('h1'); await wait(page)
    see(`${name}: click outside`, { open: await is(), focus: await focused(page) })
    for (const how of ['Enter', 'click']) {
      await load(page, base); await page.focus(button); await press(page, 'Enter')
      const to = page.locator(`${id ? '#pages' : 'details nav'} a[href="#storing"]`)
      if (how === 'click') await to.click(); else { await to.focus(); await page.keyboard.press('Enter') }
      await wait(page)
      const after = { hash: new URL(page.url()).hash, open: await is(), focus: await focused(page) }
      after.headingTop = await page.evaluate(() => Math.round(document.getElementById('storing').getBoundingClientRect().top))
      after.covered = id ? await page.evaluate(() => { const p = document.getElementById('pages').getBoundingClientRect(), h = document.getElementById('storing').getBoundingClientRect(); return p.width > 0 && p.bottom > h.top && p.top < h.bottom && p.right > h.left && p.left < h.right }) : false
      after.nextTab = (await walk(['Tab']))[0]
      see(`${name}: follow to the heading by ${how}`, after)
    }
  }
}, { viewport: { width: 800, height: 500 } })

await probe('the command search', async ({ page, base, see, expect, engine }) => {
  const run = async (how) => {
    await load(page, base)
    await page.evaluate(() => { window.ran = 0; document.querySelector('[data-does="Print to PDF"]').addEventListener('click', () => ran++) })
    await page.click('[commandfor="find"]'); await wait(page)
    await page.keyboard.type('to pdf')
    if (how === 'keys') { await press(page, 'ArrowDown'); await press(page, 'Enter') } else { await page.click('#find [role=option]'); await wait(page) }
    return { ran: await page.evaluate(() => ran), dialog: (await state(page, 'find')).open, focus: await focused(page), field: await page.inputValue('#wanted') }
  }
  for (const how of ['keys', 'pointer']) { const got = await run(how); see(`by ${how}`, got); expect('the command ran, times', got.ran, 1) }
  await alter(page, new URL('recipes/what-else.html', here), `**${path}`, 'text/html', [['if (!event.isTrusted) done()', 'done()'], ["field.value = '' // empty", '// not emptied, empty']])
  for (const how of ['keys', 'pointer']) { const got = await run(how); see(`control, every change heard and the field not emptied, by ${how}`, got); expect('the command ran, times', got.ran, engine === 'webkit' ? 1 : 2) }
})

await probe('the accessibility tree', async ({ page, base, see, engine, ax }) => {
  await load(page, base)
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const real = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes
    .filter((n) => !n.ignored && (/Ada's order/.test(n.name?.value ?? '') || /^menu/.test(n.role?.value)))
    .map((n) => [n.role.value, n.name?.value, n.properties?.find((p) => p.name === 'expanded')?.value.value])
  see('closed, button', await ax(opener))
  if (cdp) see('closed, engine tree [role, name, expanded]', await real())
  await byKey(page)
  see('open, button', await ax(opener))
  see('open, menu', await ax('#m-ada'))
  if (cdp) see('open, engine tree', await real())
})

await probe('without JavaScript', async ({ page, base, see }) => {
  const open = async () => { await asShipped(page); await page.goto(`${base}${path}`) }
  const walk = async (n) => { const out = []; for (let i = 0; i < n; i++) { await press(page, 'Tab'); out.push(await focused(page)) } return out }
  await open(); await byClick(page)
  see('menu by click', await state(page, 'm-ada'))
  see('Tab x6', await walk(6))
  see('menu after the walk, open', (await state(page, 'm-ada')).open)
  await open(); await byKey(page, 'ArrowDown'); see('Down on the menu button', await state(page, 'm-ada'))
  await byKey(page, 'Enter'); await page.click(item('Duplicate')); await wait(page)
  see('after clicking Duplicate', { ...(await state(page, 'm-ada')), said: await said(page) })
  await press(page, 'Escape'); see('then Escape', await state(page, 'm-ada'))
  await byClick(page); await page.click(item('Delete')); await wait(page)
  see('Delete', await state(page, 'ask'))
  await press(page, 'Escape'); see('then Escape', { dialog: (await state(page, 'ask')).open, menu: await state(page, 'm-ada') })
  await open(); await page.click('[commandfor="pages"]'); await wait(page); see('popover of links', await state(page, 'pages'))
  await press(page, 'Escape'); see('then Escape', await state(page, 'pages'))
  await open(); await page.click('details summary'); see('details', await details(page))
  await open(); await page.click('[commandfor="ways"]'); await wait(page); see('split button, the second', await state(page, 'ways'))
  await open(); await page.click('[commandfor="find"]'); await wait(page); see('find a command', await state(page, 'find'))
  see('its field still names a datalist', await page.getAttribute('#wanted', 'list'))
  await page.click('#find button'); await wait(page); see('after Close', await state(page, 'find'))
}, { javaScriptEnabled: false })

for (const width of [390, 1000]) {
  await probe(`at ${width} px`, async ({ page, base, see, expect, engine }) => {
    const shot = async (name) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${engine}-${width}-${name}.png`, fullPage: name === 'page' })
    const out = (selector) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(), d = document.documentElement; return { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), outside: r.left < 0 || r.right > d.clientWidth || d.scrollWidth > d.clientWidth } }, selector)
    await load(page, base); await shot('page'); see('the table', await out('table'))
    for (const [name, button, layer] of [['menu', opener, '#m-ada'], ['popover', '[commandfor="pages"]', '#pages'], ['split', '[commandfor="ways"]', '#ways'], ['find', '[commandfor="find"]', '#find']]) {
      await load(page, base); await page.click(button); await wait(page)
      if (name === 'find') { await page.keyboard.type('print'); await wait(page) }
      const got = await out(layer); see(name, got); expect(`${name} stays in the window`, got.outside, false)
      await shot(name)
    }
    await load(page, base); await byClick(page); await page.click(item('Delete')); await wait(page); see('delete dialog', await out('#ask')); await shot('delete')
  }, { viewport: { width, height: 800 } })
}
