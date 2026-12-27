// One press: what the native button and form settle when a button is pressed twice or cannot be pressed.
import { probe } from './browser.mjs'

const script = '/dist/components/toolbar.js'
const setup = (page) => page.evaluate(() => {
  window.log = []; window.cmds = []
  addEventListener('submit', (e) => { e.preventDefault(); log.push(e.submitter?.id ?? '(none)') })
  addEventListener('command', (e) => cmds.push(`${e.command} from ${e.source?.id}`), true)
})
const take = (page) => page.evaluate(() => ({ submits: log.splice(0), commands: cmds.splice(0) }))
const load = async (page) => { await page.addScriptTag({ url: script, type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-toolbar')) }
const active = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)

await probe('1: which buttons in a form submit', async ({ page, blank, see }) => {
  const bar = (type) => `<insufferable-toolbar aria-label="Format">
    <button id="plain" ${type}>Clear</button><button id="toggle" ${type} aria-pressed="false">Bold</button>
    <button id="disc" ${type} aria-expanded="false" aria-controls="pane">More</button></insufferable-toolbar><div id="pane" hidden>pane</div>`
  const only = `<insufferable-toolbar aria-label="Format"><button id="toggle" aria-pressed="false">Bold</button></insufferable-toolbar>`
  const field = `<input id="field" aria-label="Variety">`
  const send = `<button id="send" type="submit">Add</button><button id="control" type="button">Control</button>`
  for (const [name, html, ids] of [
    ['submit first, no type', `<form>${field}${send}${bar('')}</form>`, ['send', 'control', 'plain', 'toggle', 'disc']],
    ['toolbar first, no type', `<form>${bar('')}${field}${send}</form>`, ['plain', 'toggle', 'disc']],
    ['toolbar of one toggle first, no type', `<form>${only}${field}${send}</form>`, ['toggle']],
    ['toolbar first, type=button', `<form>${bar('type="button"')}${field}${send}</form>`, ['plain', 'toggle', 'disc']],
    ['no form (control for the commands)', `${bar('')}`, ['toggle', 'disc']],
  ]) {
    for (const loaded of [false, true]) {
      await blank(html); await setup(page); if (loaded) await load(page)
      const out = []
      for (const id of ids) {
        await page.click(`#${id}`)
        const state = await page.getAttribute(`#${id}`, 'aria-pressed') ?? await page.getAttribute(`#${id}`, 'aria-expanded')
        out.push({ click: id, ...await take(page), ...(state === null ? {} : { state }) })
      }
      if (await page.$('#field')) { await page.focus('#field'); await page.keyboard.press('Enter'); out.push({ enterInField: true, ...await take(page) }) }
      see(`${name}, script ${loaded ? 'loaded' : 'absent'}`, out)
    }
  }
})

await probe('2: a submit button pressed twice', async ({ page, blank, see, expect }) => {
  for (const mode of ['plain', 'aria-busy', 'aria-disabled', 'disabled', 'aria-disabled and the handler checks it']) {
    for (const way of ['click twice', 'double click', 'Enter in field twice', 'Enter on button twice', 'Space on button twice']) {
      await blank(`<form><input id="field" aria-label="Variety"><button id="send">Add</button><input id="next" aria-label="Next"></form>`)
      await page.evaluate((mode) => {
        window.log = []; window.clicks = 0; window.sent = 0
        const b = document.querySelector('#send')
        b.addEventListener('click', () => clicks++)
        document.forms[0].addEventListener('submit', (e) => {
          e.preventDefault(); log.push('submit')
          if (mode.endsWith('checks it') && b.getAttribute('aria-disabled') === 'true') return
          sent++
          if (mode === 'aria-busy') b.setAttribute('aria-busy', 'true')
          if (mode.startsWith('aria-disabled')) b.setAttribute('aria-disabled', 'true')
          if (mode === 'disabled') b.disabled = true
        })
      }, mode)
      await page.focus(way.includes('field') ? '#field' : '#send')
      if (way === 'double click') await page.dblclick('#send')
      else for (let i = 0; i < 2; i++) {
        if (way === 'click twice') { const box = await page.locator('#send').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2) }
        else await page.keyboard.press(way.startsWith('Space') ? 'Space' : 'Enter')
      }
      const after = await active(page)
      const got = await page.evaluate(() => ({ submits: log.length, clicks, sent }))
      await page.keyboard.press('Tab')
      see(`${mode} · ${way}`, { ...got, focus: after, afterTab: await active(page) })
    }
  }
})

await probe('2b: a real request to a slow server, and the submitter name', async ({ page, base, blank, see }) => {
  for (const mode of ['plain', 'disabled', 'aria-disabled']) {
    const hits = []
    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await page.route('**/slow*', async (route) => { hits.push(new URL(route.request().url()).search); await new Promise((r) => setTimeout(r, 1500)); await route.fulfill({ status: 204 }).catch(() => {}) })
    await blank(`<form action="/slow"><input name="variety" value="quince" aria-label="Variety"><button id="send" name="do" value="print">Print these</button></form>`)
    await page.evaluate((mode) => {
      document.forms[0].addEventListener('submit', (e) => {
        if (mode === 'disabled') e.submitter.disabled = true
        if (mode === 'aria-disabled') e.submitter.setAttribute('aria-disabled', 'true')
      })
    }, mode)
    const box = await page.locator('#send').boundingBox()
    for (let i = 0; i < 2; i++) { await page.mouse.click(box.x + 5, box.y + 5); await page.waitForTimeout(150) }
    await page.waitForTimeout(2000)
    see(`${mode}: requests received`, hits)
  }
})

await probe('3: a button that stops answering under the focus', async ({ page, blank, see }) => {
  for (const how of ['nothing (control)', 'disabled', 'aria-disabled']) {
    await blank(`<input id="before" aria-label="Before"><insufferable-toolbar aria-label="Edit"><button id="undo">Undo</button><button id="redo">Redo</button><button id="bold" aria-pressed="false">Bold</button></insufferable-toolbar><input id="after" aria-label="After">`)
    await load(page)
    await page.evaluate((how) => {
      window.clicks = 0
      undo.addEventListener('click', () => { clicks++; if (how === 'disabled') undo.disabled = true; if (how === 'aria-disabled') undo.setAttribute('aria-disabled', 'true') })
    }, how)
    const where = async (step) => ({ step, focus: await active(page), stop: await page.$$eval('[tabindex="0"]', (a) => a.map((b) => b.id)), clicks: await page.evaluate(() => clicks) })
    const out = []
    await page.focus('#before'); await page.keyboard.press('Tab'); out.push(await where('Tab in'))
    for (const key of ['Enter', 'Enter', 'ArrowRight', 'Tab', 'Shift+Tab']) { await page.keyboard.press(key); await page.waitForTimeout(100); out.push(await where(key)) }
    see(how, out)
    // The same, but Tab straight after the press.
    await page.evaluate(() => { undo.disabled = false; undo.removeAttribute('aria-disabled') })
    await page.focus('#undo'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    const first = await active(page); await page.keyboard.press('Tab')
    see(`${how}: press then Tab`, [first, await active(page)])
    await page.evaluate(() => { undo.disabled = false; undo.removeAttribute('aria-disabled') })
    await page.focus('#undo'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await page.keyboard.press('Shift+Tab')
    see(`${how}: press then Shift+Tab`, await active(page))
  }
})

await probe('4: reset', async ({ page, blank, see, expect }) => {
  await blank(`<form><input id="a" value="Quince" aria-label="a"><input id="b" value="Quince" aria-label="b"><input id="c" value="Quince" aria-label="c"><button type="reset" id="r">Discard</button></form>`)
  await page.evaluate(() => { a.value = 'written by value'; b.setAttribute('value', 'written by attribute') })
  await page.fill('#c', 'typed'); await page.evaluate(() => c.setAttribute('value', 'saved by the script'))
  see('before reset', await page.$$eval('input', (all) => all.map((i) => i.value)))
  await page.click('#r')
  expect('after reset', await page.$$eval('input', (all) => all.map((i) => i.value)), ['Quince', 'written by attribute', 'saved by the script'])
})

await probe('5: what a press on an unavailable button reaches', async ({ page, blank, see }) => {
  await blank(`<div id="box"><button id="d" disabled aria-describedby="why">Undo</button> <button id="ad" aria-disabled="true" aria-describedby="why">Redo</button></div><p id="why">Nothing to undo.</p>`)
  await page.evaluate(() => { window.got = []; for (const t of ['pointerdown', 'click']) box.addEventListener(t, (e) => got.push(`${t} ${e.target.id}`)) })
  for (const id of ['d', 'ad']) {
    const box = await page.locator(`#${id}`).boundingBox()
    await page.mouse.click(box.x + 5, box.y + 5)
    see(`click on ${id}`, await page.evaluate(() => got.splice(0)))
  }
})

await probe('6: Enter past a command button written in the markup, and the way back to an aria-disabled one', async ({ page, blank, see }) => {
  for (const [name, html] of [
    ['command button first, written in markup', `<form><button id="cmd" command="--x" commandfor="t">X</button><input id="field" aria-label="f"><button id="send">Add</button></form><div id="t"></div>`],
    ['command button first, attributes added by script', `<form><button id="cmd">X</button><input id="field" aria-label="f"><button id="send">Add</button></form><div id="t"></div>`],
  ]) {
    await blank(html); await setup(page)
    if (name.endsWith('script')) await page.evaluate(() => { cmd.setAttribute('commandfor', 't'); cmd.setAttribute('command', '--x') })
    await page.focus('#field'); await page.keyboard.press('Enter')
    see(name, await take(page))
  }
  await blank(`<insufferable-toolbar aria-label="Edit"><button id="undo" aria-disabled="true">Undo</button><button id="redo">Redo</button></insufferable-toolbar>`)
  await load(page)
  await page.focus('#redo'); await page.keyboard.press('ArrowLeft')
  const left = await active(page); await page.keyboard.press('Home')
  see('from Redo, Left then Home, Undo aria-disabled', [left, await active(page)])
})
