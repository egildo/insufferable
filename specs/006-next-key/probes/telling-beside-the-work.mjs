// Where may an explanation live: one sentence of help placed four ways beside one field, the tooltip's platform support, and an inspector built three ways.
// Run: node telling-beside-the-work.mjs [help|hint|panel|dialog]   (no argument runs all)
// The field's description is read from the engine's own tree in Chromium only (CDP); Playwright exposes no description for Firefox or WebKit.
import { probe } from './browser.mjs'

const only = process.argv[2]
const run = async (name, ...args) => { if (!only || only === name) await probe(...args) }

const TEXT = 'Condition means how ripe and unbruised the fruit is.'
const kit = `<script type="module" src="/dist/components/tooltip.js"></script>`
const field = (by = 'h') => `<label for="f">Condition</label> <input id="f" name="f"${by ? ` aria-describedby="${by}"` : ''}>`
const ways = {
  none: field(null),
  misspelled: `${field('hlep')}<p id="h">${TEXT}</p>`,
  visible: `${field()}<p id="h">${TEXT}</p>`,
  details: `${field()}<details><summary id="t">What does condition mean?</summary><p id="h">${TEXT}</p></details>`,
  popover: `${field()} <button id="t" type="button" commandfor="h" command="toggle-popover" aria-label="About condition">?</button><div id="h" popover>${TEXT}</div>`,
  tooltip: `${field()} <button id="t" type="button" aria-label="About condition" interestfor="h">?</button><insufferable-tooltip id="h" popover="hint">${TEXT}</insufferable-tooltip>`,
}

async function description(page, engine, selector) {
  if (engine !== 'chromium') return 'unknown (no engine tree here)'
  const cdp = await page.context().newCDPSession(page)
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
  await cdp.detach()
  return nodes[0].description?.value ?? ''
}
const where = (page) => page.evaluate(() => { const a = document.activeElement; return a.id || a.tagName.toLowerCase() })
const shown = (page) => page.evaluate(() => !!document.getElementById('h')?.checkVisibility({ visibilityProperty: true }))
const load = async (blank, page, name, script) => {
  await blank(`<main style="padding:2rem">${ways[name]}</main>${script ? kit : ''}`)
  if (script && name === 'tooltip') await page.waitForFunction(() => customElements.get('insufferable-tooltip'))
}

await run('help', 'help: keyboard', async ({ page, blank, see, expect, engine }) => {
  for (const name of Object.keys(ways)) {
    for (const script of name === 'tooltip' ? [true, false] : [true]) {
      await load(blank, page, name, script)
      const label = `${name}${script ? '' : ' (no script)'}`
      const closed = await description(page, engine, '#f')
      if (engine === 'chromium') expect(`${label}: field description while closed`, closed, ['none', 'misspelled', 'details'].includes(name) ? '' : TEXT)
      if (['none', 'misspelled'].includes(name)) continue
      if (engine === 'chromium' && name === 'tooltip') see(`${label}: button description`, await description(page, engine, '#t'))
      await page.focus('#f')
      await page.keyboard.type('bru')
      const trail = [`field help=${await shown(page)}`]
      if (name !== 'visible') {
        await page.keyboard.press('Tab')
        await page.waitForTimeout(600)
        trail.push(`Tab->${await where(page)} help=${await shown(page)}`)
        if (name !== 'tooltip') {
          await page.keyboard.press('Enter')
          await page.waitForTimeout(100)
          trail.push(`Enter->${await where(page)} help=${await shown(page)}`)
        }
        await page.keyboard.press('Shift+Tab')
        await page.waitForTimeout(400)
        trail.push(`Shift+Tab->${await where(page)} help=${await shown(page)} selection=${await page.$eval('#f', (f) => `${f.selectionStart}-${f.selectionEnd}`)}`)
        if (await where(page) !== 'f') { await page.focus('#f'); trail.push('(focus forced back)') }
      }
      await page.keyboard.type('ised')
      see(label, trail.join(' | '))
      see(`${label}: value after typing bru, help, ised`, await page.inputValue('#f'))
    }
  }
})

await run('help', 'help: WebKit with Option+Tab', async ({ page, blank, see }) => {
  for (const name of ['popover', 'tooltip']) {
    await load(blank, page, name, true)
    await page.focus('#f'); await page.keyboard.type('bru')
    await page.keyboard.press('Alt+Tab'); await page.waitForTimeout(600)
    const trail = [`Option+Tab->${await where(page)} help=${await shown(page)}`]
    if (name === 'popover') { await page.keyboard.press('Enter'); trail.push(`Enter help=${await shown(page)}`) }
    await page.keyboard.press('Alt+Shift+Tab'); await page.waitForTimeout(400)
    await page.keyboard.type('ised')
    see(name, `${trail.join(' | ')} | back->${await where(page)} value=${await page.inputValue('#f')}`)
  }
}, { engines: ['webkit'] })

await run('help', 'help: touch', async ({ page, blank, see }) => {
  for (const name of ['visible', 'details', 'popover', 'tooltip']) {
    for (const script of [true, false]) {
      await load(blank, page, name, script)
      await page.tap('#f')
      await page.keyboard.type('bru')
      if (name !== 'visible') await page.tap('#t')
      await page.waitForTimeout(1000)
      const seen = await shown(page)
      const at = await where(page)
      await page.tap('#f')
      await page.waitForTimeout(400)
      const after = await shown(page)
      await page.keyboard.type('ised')
      see(`${name} script=${script}`, `tap: help=${seen} focus=${at}; tap field: help=${after} value=${await page.inputValue('#f')}`)
    }
  }
}, { hasTouch: true, viewport: { width: 390, height: 700 } })

const open = (page) => page.evaluate(() => [...document.querySelectorAll('[popover],dialog')].filter((e) => e.matches(':popover-open') || (e.tagName === 'DIALOG' && e.open)).map((e) => e.id))
const hintIn = `<button id="t" type="button" aria-label="About" interestfor="h">?</button><insufferable-tooltip id="h" popover="hint">${TEXT}</insufferable-tooltip>`

await run('hint', 'hint: platform', async ({ page, blank, see, expect, engine }) => {
  await blank('<button></button>')
  see('interestForElement, popover=hint, interest-delay, commandFor, closedBy', await page.evaluate(() => {
    const d = document.createElement('div'); d.setAttribute('popover', 'hint')
    return ['interestForElement' in HTMLButtonElement.prototype, d.popover, CSS.supports('interest-delay-start', '1s'), 'commandForElement' in HTMLButtonElement.prototype, 'closedBy' in HTMLDialogElement.prototype]
  }))
  const ready = () => page.waitForFunction(() => customElements.get('insufferable-tooltip'))
  await blank(`<p id="own">Own words.</p><main style="padding:4rem">${hintIn.replace('type="button"', 'type="button" aria-describedby="own"')}</main>${kit}`)
  await ready()
  expect('own aria-describedby survives', await page.getAttribute('#t', 'aria-describedby'), 'own h')
  see('popover attribute after upgrade', await page.getAttribute('#h', 'popover'))
  await page.hover('#t'); await page.waitForTimeout(700)
  see('shown on hover', await shown(page))
  const box = await page.locator('#h').boundingBox()
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 }); await page.waitForTimeout(700)
    see('still shown with pointer on the hint', await shown(page))
    await page.mouse.move(1, 1); await page.waitForTimeout(700)
    see('shown after pointer leaves', await shown(page))
  }
  for (const [name, html] of [
    ['inside popover', `<button id="o" commandfor="p" command="toggle-popover">Open</button><div id="p" popover>${hintIn}</div>`],
    ['inside modal dialog', `<button id="o" commandfor="p" command="show-modal">Open</button><dialog id="p"><button type="button">first</button>${hintIn}</dialog>`],
    ['inside popover, button without interest', `<button id="o" commandfor="p" command="toggle-popover">Open</button><div id="p" popover><button id="t">plain</button></div>`],
  ]) {
    for (const by of ['focus', 'hover']) {
      await blank(`<main>${html}</main>${kit}`)
      await page.waitForTimeout(200)
      await page.focus('#o'); await page.keyboard.press('Enter'); await page.waitForTimeout(200)
      if (by === 'hover') await page.hover('#t')
      else {
        // A dialog focuses its first control by itself, with no keyboard interest: leave and come back by key.
        await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
      }
      await page.waitForTimeout(700)
      const log = [`before: ${JSON.stringify(await open(page))} focus=${await where(page)}`]
      for (let i = 0; i < 2; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); log.push(`Esc: ${JSON.stringify(await open(page))}`) }
      see(`${name}, hint by ${by}`, log.join(' | '))
    }
  }
  // The case that must come out the other way: two layers, each opened by its own key press, close one at a time.
  await blank(`<button id="o" commandfor="d" command="show-modal">Open</button><dialog id="d"><button id="o2" commandfor="p" command="toggle-popover">More</button><div id="p" popover>${TEXT}</div></dialog>`)
  await page.focus('#o'); await page.keyboard.press('Enter'); await page.focus('#o2'); await page.keyboard.press('Enter')
  const log = [JSON.stringify(await open(page))]
  for (let i = 0; i < 2; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); log.push(`Esc: ${JSON.stringify(await open(page))}`) }
  see('control: popover in modal dialog, no hint', log.join(' | '))
})

const records = `<div id="list" style="width:100%"><input id="q" aria-label="Filter records">${[1, 2, 3].map((n) => `<p><button type="button" class="rec" id="r${n}" onclick="document.body.dataset.picked=this.id">Record ${n}: a quince tree in the north orchard</button></p>`).join('')}</div>`
const inner = `<h2 id="pt">Details</h2><label>Note <input id="note"></label> <button type="button" id="x">Close</button>`
const inspectors = {
  aside: `<div style="display:flex;flex-wrap:wrap;gap:1rem"><div style="flex:1 1 20rem">${records}</div><aside id="p" aria-labelledby="pt" style="flex:1 1 16rem">${inner}</aside></div>`,
  popover: `<button id="o" commandfor="p" command="toggle-popover">Details</button>${records}<div id="p" popover="manual" aria-labelledby="pt">${inner}</div>`,
  drawer: `<button id="o" type="button" onclick="document.getElementById('p').show()">Details</button>${records}<dialog id="p" class="drawer" aria-labelledby="pt">${inner}</dialog>`,
}

await run('panel', 'panel: inspector', async ({ page, blank, see }) => {
  for (const size of [{ width: 1200, height: 700 }, { width: 390, height: 700 }]) {
    await page.setViewportSize(size)
    for (const [name, html] of Object.entries(inspectors)) {
      await blank(`<main style="padding:1rem">${html}</main>`)
      const label = `${name} ${size.width}`
      const tabs = []
      if (name !== 'aside') { await page.focus('#o'); await page.keyboard.press('Enter'); await page.waitForTimeout(600) }
      tabs.push(`after open: ${await where(page)}`)
      if (name !== 'aside') await page.focus('#o'); else await page.focus('#q')
      for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); tabs.push(await where(page)) }
      see(`${label}: Tab from ${name === 'aside' ? 'filter' : 'opener'}`, tabs.join(' '))
      see(`${label}: panel box, covered controls`, await page.evaluate(() => {
        const r = document.getElementById('p').getBoundingClientRect()
        const covered = [...document.querySelectorAll('#o,#q,.rec')].filter((e) => { const b = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) }).map((e) => e.id)
        return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), covered }
      }))
      const b = await page.locator('#r2').boundingBox()
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
      const picked = await page.evaluate(() => document.body.dataset.picked ?? null)
      const q = await page.locator('#q').boundingBox()
      await page.mouse.click(q.x + 10, q.y + q.height / 2); await page.keyboard.type('qu')
      see(`${label}: click record 2, type in filter`, { picked, typed: await page.inputValue('#q'), panelStillShown: await page.locator('#p').isVisible() })
      await page.focus('#q'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
      const fromList = await page.locator('#p').isVisible()
      if (fromList) { await page.focus('#note'); await page.keyboard.press('Escape'); await page.waitForTimeout(600) }
      see(`${label}: still shown after Escape in list / in panel`, [fromList, await page.locator('#p').isVisible()])
    }
  }
})

await run('dialog', 'dialog: opening non-modal by markup, and closedby', async ({ page, blank, see, expect }) => {
  const state = () => page.evaluate(() => { const d = document.getElementById('d'); return `open=${d.open} popover=${d.matches(':popover-open')} modal=${d.matches(':modal')}` })
  for (const [name, button, attrs] of [
    ['command=show', 'commandfor="d" command="show"', ''],
    ['command=show-modal (control)', 'commandfor="d" command="show-modal"', ''],
    ['toggle-popover on dialog popover=manual', 'commandfor="d" command="toggle-popover"', 'popover="manual"'],
  ]) {
    await blank(`<button id="o" ${button}>Open</button><input id="q"><dialog id="d" class="drawer" ${attrs} aria-label="Details"><input id="note"></dialog>`)
    await page.click('#o'); await page.waitForTimeout(600)
    see(name, `${await state()} focus=${await where(page)} box=${JSON.stringify(await page.locator('#d').boundingBox())}`)
    if (attrs) see('its tree', await page.locator('#d').ariaSnapshot())
  }
  for (const how of ['show', 'showModal']) {
    for (const by of [null, 'none', 'closerequest', 'any']) {
      const result = []
      for (const act of ['Escape', 'click outside']) {
        await blank(`<input id="q"><dialog id="d"${by ? ` closedby="${by}"` : ''}><input id="note"></dialog>`)
        await page.$eval('#d', (d, how) => d[how](), how)
        await page.waitForTimeout(100)
        // A real click first, so that the engine has a user activation to close against.
        await page.click('#note')
        if (act === 'Escape') await page.keyboard.press('Escape'); else await page.mouse.click(5, 5)
        await page.waitForTimeout(200)
        result.push(`${act}: ${await page.$eval('#d', (d) => d.open) ? 'stays' : 'closes'}`)
      }
      see(`${how} closedby=${by ?? 'absent'}`, result.join(', '))
    }
  }
})
