// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Which waiting, empty and failed states does a page say, and which only a sentence says?
// Chromium's own tree through CDP; Firefox and WebKit give ariaSnapshot, which is Playwright reading the DOM, not the engine.
// Run: node recipe-did-it-take-words.mjs      Pictures: SHOTS=/some/folder node recipe-did-it-take-words.mjs
import { writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const shots = process.env.SHOTS

await probe('did it take: words', async ({ page, engine, see, expect, ax, blank }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const native = async (selector) => {
    const { result } = await cdp.send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
    if (n.ignored) return { ignored: true }
    return { role: n.role.value, name: n.name?.value, description: n.description?.value, ...Object.fromEntries((n.properties ?? []).filter((p) => !/focusable|invalid/.test(p.name)).map((p) => [p.name, p.value.value])) }
  }
  const read = async (selector) => (cdp ? native(selector) : ax(selector))
  // Every name in the tree a reader is given, in order.
  const words = async () => cdp
    ? (await cdp.send('Accessibility.getFullAXTree')).nodes.filter((n) => !n.ignored && n.role.value === 'StaticText').map((n) => n.name.value)
    : ax('body')

  see('--- 1 the Save button', '')
  const buttons = {
    rest: '<button>Save</button>',
    busy: '<button aria-busy="true">Save</button>',
    'busy, aria-disabled': '<button aria-busy="true" aria-disabled="true">Save</button>',
    'words changed': '<button>Saving…</button>',
    'status beside': '<button>Save</button> <p role="status">Saving the note…</p>',
    'control: disabled': '<button disabled>Save</button>',
    'busy, words in a span': '<button aria-busy="true"><span>Save</span></button>',
  }
  const got = {}
  for (const [what, html] of Object.entries(buttons)) {
    await blank(html)
    got[what] = await read('button')
    see(what, got[what])
    if (what === 'status beside') see('status beside: the status itself', await read('[role=status]'))
  }
  expect('control: disabled reads differently from rest', JSON.stringify(got['control: disabled']) !== JSON.stringify(got.rest), true)
  if (cdp) {
    const { busy, ...others } = got.busy
    see('busy against rest: the only difference is', { busy })
    expect('busy minus its attribute equals rest', others, got.rest)
    expect('busy words in a span: name', got['busy, words in a span'].name, '')
  }

  see('--- 2 nothing yet, or not loaded', '')
  const empty = (title, line, action) => `<main style="inline-size:420px"><section class="empty" aria-labelledby="t"><h2 id="t">${title}</h2><p>${line}</p>${action}</section></main>`
  const pair = { none: empty('No recipes yet', 'Write down the first one.', '<button>New recipe</button>'), failed: empty('We could not load your recipes', 'Nothing was lost.', '<a href="/recipes">Try again</a>') }
  const left = {}
  for (const [what, html] of Object.entries(pair)) {
    await blank(html)
    see(`${what}: as written`, await ax('section'))
    const skeleton = await page.$eval('section', (s) => {
      for (const e of s.querySelectorAll('h2, p, button, a')) e.textContent = ''
      const box = getComputedStyle(s)
      return { box: [s.className, box.borderTopStyle, box.borderTopColor, box.backgroundColor], markup: s.innerHTML }
    })
    left[what] = { ...skeleton, tree: await ax('section') }
    see(`${what}: words removed`, left[what])
  }
  expect('the box is identical', left.none.box, left.failed.box)
  const drop = (m) => m.replace(/<(button|a)\b.*$/, '')
  expect('without the action, the markup is identical', drop(left.none.markup), drop(left.failed.markup))
  expect('control: the action is not identical (button, link)', left.none.markup !== left.failed.markup, true)

  const loading = (line) => `<article class="card" aria-busy="true">${line}<div class="skeleton" aria-hidden="true"></div><div class="skeleton" aria-hidden="true"></div></article>`
  for (const [what, line] of [['skeletons alone', ''], ['skeletons and a sentence', '<p role="status">Loading your recipes…</p>']]) {
    await blank(loading(line))
    see(`${what}: visible words`, await page.evaluate(() => document.body.innerText))
    see(`${what}: words in the tree`, await words())
    see(`${what}: article`, await read('article'))
  }

  see('--- 3 reduced motion: working, abandoned, finished', '')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const held = []
  await page.route('**/save', (route) => { held.push(route) })
  const seen = {}
  for (const how of ['working', 'abandoned', 'finished']) {
    held.length = 0
    await blank('<button>Save</button>')
    // The abandoned app: the request fails and nothing takes aria-busy off.
    await page.evaluate(() => { const b = document.querySelector('button'); b.setAttribute('aria-busy', 'true'); window.state = 'pending'
      fetch('/save', { method: 'POST' }).then(() => { b.removeAttribute('aria-busy'); window.state = 'answered' }, () => { window.state = 'failed' }) })
    await page.waitForTimeout(300)
    if (how === 'abandoned') await held[0].abort('connectionfailed')
    if (how === 'finished') await held[0].fulfill({ status: 204 })
    await page.waitForTimeout(500)
    const one = await page.locator('button').screenshot()
    await page.waitForTimeout(350)
    seen[how] = { state: await page.evaluate(() => window.state), markup: await page.evaluate(() => document.body.innerHTML), picture: (await page.locator('button').screenshot()).toString('base64'), tree: await read('button'), still: one.equals(await page.locator('button').screenshot()) }
    see(how, { state: seen[how].state, markup: seen[how].markup, still: seen[how].still })
  }
  expect('working and abandoned: states really differ', [seen.working.state, seen.abandoned.state], ['pending', 'failed'])
  const same = (k) => JSON.stringify(seen.working[k]) === JSON.stringify(seen.abandoned[k])
  expect('working and abandoned: markup, picture, tree the same', [same('markup'), same('picture'), same('tree')], [true, true, true])
  expect('control: finished looks different', seen.finished.picture !== seen.working.picture, true)
  await page.unroute('**/save')

  see('--- 4 forced colours', '')
  // One button, its content swapped, so that position cannot make two pictures differ.
  const trio = '<p style="display:flex;gap:16px;padding:8px"><button id="bare" aria-busy="true">Save the note</button><button id="span" aria-busy="true"><span>Save the note</span></button><button id="rest">Save the note</button></p>'
  for (const forced of ['none', 'active']) {
    await page.emulateMedia({ forcedColors: forced, reducedMotion: 'reduce' })
    const picture = async (content) => { await blank(`<p style="padding:8px"><button aria-busy="true">${content}</button></p>`); return page.locator('button').screenshot() }
    const bare = await picture('Save the note'), span = await picture('<span>Save the note</span>')
    await blank(trio)
    const ring = await page.$eval('#span', (b) => { const s = getComputedStyle(b, '::after'); return { top: s.borderTopColor, right: s.borderRightColor, bottom: s.borderBottomColor, left: s.borderLeftColor, width: s.borderTopWidth } })
    see(`forced-colors ${forced}: query matches`, await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
    see(`forced-colors ${forced}: ring borders`, ring)
    see(`forced-colors ${forced}: bare and span look the same`, bare.equals(span))
    if (shots) writeFileSync(`${shots}/forced-${engine}-${forced}.png`, await page.locator('p').screenshot())
    if (forced === 'active' && engine === 'chromium') expect('forced colours: arc and track one colour, so a closed circle', ring.top === ring.right, true)
    if (forced === 'active' && engine === 'firefox') expect('forced colours, Firefox emulation: the ring is not painted', [ring.top, ring.right], ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'])
    if (forced === 'none') expect('control: arc and track differ without forced colours', ring.top !== ring.right, true)
    if (forced === 'none') expect('control, no forced colours: bare and span look the same', bare.equals(span), true)
    else if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches) && engine === 'chromium') expect('forced colours: bare words show under the ring', bare.equals(span), false)
  }
})
