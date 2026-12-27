// <insufferable-calendar>: the faults of focus and events, the file as shipped and as patched by ../notes/elements/calendar.patch,
// then each cure alone. `expect` states what should hold, so the shipped file FAILS; the patched one must hold throughout.
// The last part runs recipe-the-day-month.mjs with the patched file served. Change nothing that ships: everything goes to the temp folder.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { probe } from './browser.mjs'

const at = (path) => fileURLToPath(new URL(path, import.meta.url))
const shipped = readFileSync(at('../../../dist/components/calendar.js'), 'utf8')

const tmp = mkdtempSync(join(tmpdir(), 'calendar-'))
execFileSync('mkdir', ['-p', join(tmp, 'src/components')])
copyFileSync(at('../../../src/components/calendar.ts'), join(tmp, 'src/components/calendar.ts'))
execFileSync('patch', ['-s', '-p1', '-d', tmp, '-i', at('../notes/elements/calendar.patch')])
const patched = stripTypeScriptTypes(readFileSync(join(tmp, 'src/components/calendar.ts'), 'utf8')).replaceAll(".ts';", ".js';")

// Each cure alone, on the built file.
const change = (pairs) => pairs.reduce((code, [from, to]) => { if (!code.includes(from)) throw new Error(`calendar.js no longer holds ${from}`); return code.replace(from, () => to) }, shipped)
const alone = {
  'a, the stop follows focus': change([["this.#focus = button.value;\n    };\n    #onKeydown", "{\n            this.#focus = button.value;\n            for (const day of this.querySelectorAll('td > button'))\n                day.tabIndex = day === button ? 0 : -1;\n        }\n    };\n    #onKeydown"]]),
  'b lesser, give the focus back': change([
    ["this.replaceChildren(heading, table);\n        if (hadFocus)", "const arrowAt = [...this.querySelectorAll('header > button')].indexOf(this.getRootNode().activeElement);\n        this.replaceChildren(heading, table);\n        if (arrowAt >= 0)\n            this.querySelectorAll('header > button')[arrowAt].focus();\n        else if (hadFocus)"],
  ]),
  'b, heading built once': change([
    ["const hadFocus = this.contains(this.getRootNode().activeElement);", "const hadFocus = this.querySelector('table')?.contains(this.getRootNode().activeElement);\n        const old = this.querySelector(':scope > header');"],
    // The shortest way to try it: draw as shipped, then copy what differs onto the kept nodes.
    ["this.replaceChildren(heading, table);", "if (old) {\n            [...heading.children].forEach((fresh, i) => {\n                const node = old.children[i];\n                if (i === 1) { if (node.textContent !== fresh.textContent) node.textContent = fresh.textContent; return; }\n                for (const a of ['value', 'aria-label', 'aria-disabled'])\n                    fresh.hasAttribute(a) ? node.setAttribute(a, fresh.getAttribute(a)) : node.removeAttribute(a);\n            });\n            this.querySelector(':scope > table').replaceWith(table);\n        }\n        else\n            this.replaceChildren(heading, table);"],
  ]),
  'c, no command when unavailable': change([
    ["button.setAttribute('command', commands.show);\n    button.value = month;\n    if (disabled)\n        button.setAttribute('aria-disabled', 'true');", "button.value = month;\n    if (disabled)\n        button.setAttribute('aria-disabled', 'true');\n    else\n        button.setAttribute('command', commands.show);"],
    ["                button.setAttribute('command', commands.select);\n", ""],
    ["button.setAttribute('aria-disabled', 'true');\n                cell.append", "button.setAttribute('aria-disabled', 'true');\n                else\n                    button.setAttribute('command', commands.select);\n                cell.append"],
  ]),
  'd, the year through --show': change([
    ["const lead = [...heading].find((candidate) => candidate.value === month);\n        if (lead)\n            this.dispatchEvent(new CommandEvent('command', { command: commands.show, source: lead, cancelable: true }));\n        else\n            this.setAttribute('month', month);", "const lead = heading[month < this.#month ? 0 : 1];\n        const near = lead.value;\n        lead.value = month;\n        this.dispatchEvent(new CommandEvent('command', { command: commands.show, source: lead, cancelable: true }));\n        if (lead.value === month)\n            lead.value = near;"],
  ]),
}

const cal = (attrs, id = 'c') => `<insufferable-calendar id="${id}" previous="Previous ${id}" next="Next ${id}" ${attrs}></insufferable-calendar>`

// The cases. Each returns [got, want].
function cases({ page, blank }) {
  const open = async (attrs = 'value="2026-11-12"', html) => {
    await blank(`<input id="before">${html ?? cal(attrs)}<input id="after"><script type="module" src="/dist/components/icon.js"></script><script type="module" src="/dist/components/calendar.js"></script>`)
    await page.waitForSelector('td > button')
    await page.evaluate(() => {
      window.sent = []
      document.addEventListener('command', (e) => sent.push(`${e.command} ${e.source.value}`), true)
    })
  }
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const day = (date, id = 'c') => `#${id} td > button[value="${date}"]`
  const next = (id = 'c') => `#${id} header > button:last-child`
  const where = () => page.evaluate(() => { const a = document.activeElement; return a.closest('td') ? a.value : a.closest('header') ? a.getAttribute('aria-label') : a.id || a.tagName })
  const month = (id = 'c') => page.evaluate((id) => document.querySelector(`#${id} td > button`).value.slice(0, 7), id)
  const stop = (id = 'c') => page.evaluate((id) => [...document.querySelectorAll(`#${id} td > button[tabindex="0"]`)].map((b) => b.value), id)

  return {
    'tab out and back': async () => { await open(); await page.focus(day('2026-11-12')); await press('ArrowDown', 'Tab'); const out = await where(); await press('Shift+Tab'); return [[out, await where()], ['after', '2026-11-19']] },
    'Enter twice on Next': async () => { await open(); await page.focus(next()); await press('Enter', 'Enter'); return [[await month(), await where(), await page.getAttribute('#c', 'value')], ['2027-01', 'Next c', '2026-11-12']] },
    'Space twice on Next': async () => { await open(); await page.focus(next()); await press('Space', 'Space'); return [[await month(), await where()], ['2027-01', 'Next c']] },
    'Next passes max': async () => { await open('value="2026-11-12" max="2026-12-10"'); await page.focus(next()); await press('Enter', 'Enter'); return [[await month(), await where()], ['2026-12', 'Next c']] },
    'unavailable day, Enter and click': async () => { await open('value="2026-11-12" max="2026-11-20"'); await page.evaluate(() => document.querySelector('#c td > button[value="2026-11-25"]').focus()); await press('Enter'); await page.click(day('2026-11-26'), { force: true }); return [await page.evaluate(() => sent), []] },
    'unavailable month button': async () => { await open('value="2026-11-12" max="2026-11-20"'); await page.focus(next()); await press('Enter', 'Space'); return [[await page.evaluate(() => sent), await where()], [[], 'Next c']] },
    'the same h2 after a change of month': async () => { await open(); await page.evaluate(() => { window.h = document.querySelector('h2') }); await page.focus(next()); await press('Enter'); return [await page.evaluate(() => [h.isConnected, h === document.querySelector('h2'), h.textContent]), [true, true, 'December 2026']] },
    'an app that owns the month, Shift+PageDown': async () => {
      await open()
      await page.evaluate(() => { window.app = '2026-11'; c.setAttribute('month', app); document.addEventListener('command', (e) => { if (e.command !== '--show') return; e.preventDefault(); app = e.source.value; c.setAttribute('month', app) }, true) })
      await page.focus(day('2026-11-12'))
      const seen = async () => [await month(), await page.evaluate(() => app)]
      await press('Shift+PageDown'); const a = await seen()
      await press('PageDown'); const b = await seen()
      await press('ArrowRight'); const d = await seen()
      return [[a, b, d, await where()], [['2027-11', '2027-11'], ['2027-12', '2027-12'], ['2027-12', '2027-12'], '2027-12-13']]
    },
    'an app that refuses every month keeps it': async () => {
      await open(); await page.evaluate(() => document.addEventListener('command', (e) => { if (e.command === '--show') e.preventDefault() }, true))
      await page.focus(next()); await press('Enter'); const byButton = [await month(), await where()]
      await page.focus(day('2026-11-12')); await press('PageDown', 'Shift+PageDown', 'ArrowRight')
      return [[byButton, await month(), await where()], [['2026-11', 'Next c'], '2026-11', '2026-11-13']]
    },
    'the arrows stop at max': async () => { await open('value="2026-11-12" max="2026-11-20"'); await page.focus(day('2026-11-20')); await press('ArrowRight', 'ArrowDown', 'PageDown', 'End'); return [await where(), '2026-11-20'] },
    '30 November, arrow right': async () => { await open('value="2026-11-30"'); await page.focus(day('2026-11-30')); await press('ArrowRight'); return [[await month(), await where()], ['2026-12', '2026-12-01']] },
    'Home, End, Page, Shift+Page': async () => {
      await open(); await page.focus(day('2026-11-12')); const got = []
      for (const k of ['Home', 'End', 'PageDown', 'PageUp', 'Shift+PageDown', 'Shift+PageUp']) { await press(k); got.push(await where()) }
      return [got, ['2026-11-08', '2026-11-14', '2026-12-14', '2026-11-14', '2027-11-14', '2026-11-14']]
    },
    'a year clamped by max, and back from outside min': async () => {
      await open('value="2026-11-12" max="2027-03-05"'); await page.focus(day('2026-11-12')); await press('Shift+PageDown'); const a = [await month(), await where()]
      await open('month="2026-10" min="2026-12-05"'); await page.focus(day('2026-10-01')); await press('ArrowRight'); const b = [await month(), await where()]
      return [[a, b], [['2027-03', '2027-03-05'], ['2026-12', '2026-12-05']]]
    },
    'right to left': async () => { await open(undefined, `<div dir="rtl">${cal('value="2026-11-30"')}</div>`); await page.focus(day('2026-11-30')); await press('ArrowLeft'); const a = await where(); await press('ArrowRight'); return [[a, await where()], ['2026-12-01', '2026-11-30']] },
    'Enter on a day keeps focus': async () => { await open(); await page.focus(day('2026-11-12')); await press('ArrowRight', 'Enter'); return [[await where(), await page.getAttribute('#c', 'value'), await stop()], ['2026-11-13', '2026-11-13', ['2026-11-13']]] },
    'two calendars': async () => {
      await open(undefined, cal('value="2030-11-12"') + cal('value="2030-11-12"', 'e'))
      await page.focus(next()); await press('Enter'); await page.focus(day('2030-11-12', 'e')); await press('ArrowRight', 'Enter')
      return [[await month(), await month('e'), await stop(), await stop('e'), await page.getAttribute('#c', 'value'), await page.$$eval('h2', (all) => new Set(all.map((h) => h.id)).size)], ['2030-12', '2030-11', ['2030-12-01'], ['2030-11-13'], '2030-11-12', 2]]
    },
    'script writes value then month, focus stays outside': async () => { await open(); await page.focus(day('2026-11-12')); await page.focus('#before'); await page.evaluate(() => { c.setAttribute('value', '2026-12-19'); c.setAttribute('month', '2027-01') }); return [[await where(), await month()], ['before', '2027-01']] },
    'connected again after being moved': async () => { await open(); await page.evaluate(() => document.body.append(c)); return [await page.evaluate(() => [c.children.length, c.querySelectorAll('h2').length]), [2, 1]] },
  }
}

await probe('calendar', async (tools) => {
  const { page, see, expect, ax, engine } = tools
  let code = shipped
  await page.route('**/dist/components/calendar.js', (r) => r.fulfill({ contentType: 'text/javascript', body: code }))
  const all = cases(tools)
  for (const [name, body] of [['as shipped', shipped], ['patched', patched]]) {
    code = body; console.log(` -- ${name}`)
    for (const [what, run] of Object.entries(all)) expect(what, ...await run())
  }
  console.log(' -- each cure alone: the cases that still fail')
  for (const [name, body] of Object.entries(alone)) {
    code = body; const fails = []
    for (const [what, run] of Object.entries(all)) { const [got, want] = await run(); if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(what) }
    see(name, fails)
  }

  // The field has the answer, the month had the focus on the 12th. Reported, not judged.
  console.log(' -- the tab stop after the page writes value')
  for (const [name, body] of [['as shipped', shipped], ['patched', patched]]) {
    code = body; await all['tab out and back']() // leaves the calendar drawn
    await page.focus('#c td > button[value="2026-11-12"]'); await page.focus('#before')
    await page.evaluate(() => c.setAttribute('value', '2026-11-19'))
    see(`${name}: focus was on the 12th, page wrote the 19th; stop, chosen`, await page.evaluate(() => [c.querySelector('[tabindex="0"]').value, c.querySelector('[aria-selected=true] > button').value]))
  }

  // What an unavailable day and button say, with and without a command.
  console.log(' -- unavailable, as the accessibility snapshot names it')
  for (const [name, body] of [['with command', shipped], ['without command', patched]]) {
    code = body; await all['unavailable month button']()
    see(`${name}: button`, await ax('#c header > button:last-child'))
    see(`${name}: day`, await ax('#c td > button[value="2026-11-25"]'))
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see(`${name}: chromium tree`, nodes.filter((n) => /Next c|25 November/.test(n.name?.value) && n.role?.value === 'button').map((n) => [n.name.value, n.properties?.map((p) => `${p.name}=${p.value.value}`).join(' ')]))
      await cdp.detach()
    }
  }

  // commandfor without command: is any command event sent?
  await tools.blank('<div id="t"></div><button type="button" commandfor="t">go</button>')
  await page.evaluate(() => { window.n = 0; document.addEventListener('command', () => n++, true) })
  await page.click('button'); await page.focus('button'); await page.keyboard.press('Enter')
  expect('commandfor without command sends nothing', await page.evaluate(() => n), 0)

  // What the author writes inside, before and after the script.
  let release
  await page.unroute('**/dist/components/calendar.js')
  await page.route('**/dist/components/calendar.js', async (r) => { await new Promise((done) => { release = done }); await r.fulfill({ contentType: 'text/javascript', body: shipped }) })
  await page.route('**/inside', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><insufferable-calendar><input type="date" value="2026-11-12"></insufferable-calendar><script type="module" src="/dist/components/calendar.js"></script>' }))
  await page.goto(`${tools.base}/inside`, { waitUntil: 'commit' }); await page.waitForSelector('input')
  const before = await page.isVisible('input')
  while (!release) await page.waitForTimeout(20)
  release(); await page.waitForSelector('td > button')
  expect('a field inside: shown before the script, gone after', [before, await page.locator('input').count()], [true, 0])
})

// The two compositions without script: what is left to press.
await probe('no script: month beside the field, month in a popover', async ({ page, blank, expect }) => {
  const field = '<label>Pick on <input type="date" id="on"></label>', inside = `<insufferable-calendar><p>Type the date in the field.</p></insufferable-calendar>`
  await blank(`${field}${inside}`)
  expect('beside: the field and the sentence', [await page.isVisible('#on'), await page.isVisible('insufferable-calendar p')], [true, true])
  await blank(`${field}<button type="button" commandfor="pop" command="toggle-popover">Choose</button><div popover id="pop">${inside}</div>`)
  await page.click('button')
  expect('popover: the button still opens, onto the sentence and no month', [await page.isVisible('insufferable-calendar p'), await page.locator('td').count()], [true, 0])
}, { javaScriptEnabled: false })

// The recipe's own probe, unchanged but for serving the patched file. Its held route must pass on to ours, not to the disk.
let recipe = readFileSync(at('./recipe-the-day-month.mjs'), 'utf8')
for (const [from, to] of [
  ["'./browser.mjs'", `'${pathToFileURL(at('./browser.mjs'))}'`],
  ['route.continue()', 'route.fallback()'],
  [/new URL\('(\.\.\/recipes\/[^']+)', import\.meta\.url\)/g, (_, path) => `new URL('${pathToFileURL(at(path))}')`],
  ["async ({ page, base, engine, see, expect }) => {\n", `async ({ page, base, engine, see, expect }) => {\n  await page.route('**/dist/components/calendar.js', (r) => r.fulfill({ contentType: 'text/javascript', body: ${JSON.stringify(patched)} }))\n`],
  ["'the day: a field beside a month'", "'the recipe, patched calendar'"],
]) { const out = recipe.replace(from, to); if (out === recipe) throw new Error(`the recipe probe no longer holds ${from}`); recipe = out }
writeFileSync(join(tmp, 'recipe.mjs'), recipe)
await import(pathToFileURL(join(tmp, 'recipe.mjs')))
