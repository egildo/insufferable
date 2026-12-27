// Does what we hand people to copy work where they put it?
// Samples of dev/ (printed by page.js, and as authored), the fences of src/components/*.md, and what `insufferable init` writes.
//   node specs/006-next-key/probes/element-copied.mjs        (SHOTS=<folder> keeps screenshots of the starter)
import { execFileSync } from 'node:child_process'
import { existsSync, globSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const names = (dir, ext) => globSync(`*${ext}`, { cwd: join(root, dir) }).sort()
const scripts = names('dist/components', '.js').map((f) => `<script type="module" src="/dist/components/${f}"></script>`).join('')
const pages = names('dev', '.html').filter((f) => readFileSync(join(root, 'dev', f), 'utf8').includes('data-sample'))
const fences = names('src/components', '.md').flatMap((f) =>
  [...readFileSync(join(root, 'src/components', f), 'utf8').matchAll(/```html\n([\s\S]*?)```/g)].map((m, i) => ({ id: `${f} #${i + 1}`, html: m[1] })))

// In the page: paste is already there. Press every button of the last copy and say what each one did.
const press = () => {
  const copies = [...document.querySelectorAll('.copy')]
  const last = copies.at(-1)
  const sent = []
  const submitted = []
  document.addEventListener('command', (e) => sent.push(e), { capture: true })
  document.addEventListener('submit', (e) => { submitted.push(e); e.preventDefault() }, { capture: true })
  const out = { dead: [], wrong: [], submits: [] }
  for (const button of last.querySelectorAll('button')) {
    // A calendar draws its month again, and the buttons left behind are gone, not dead.
    if (!button.isConnected) continue
    const label = button.getAttribute('aria-label') ?? button.textContent.trim().replace(/\s+/g, ' ')
    const [n, m] = [sent.length, submitted.length]
    button.click()
    const event = sent[n]
    if (submitted.length > m && !button.closest('form[method=dialog]')) out.submits.push(label)
    if (event && copies.length > 1 && !last.contains(event.target)) out.wrong.push(label)
    const aim = button.getAttribute('commandfor')
    // A command that never arrives: no such target, or an untyped button in a form, which HTML lets do nothing.
    if (aim && !button.disabled && !event) out.dead.push(label)
  }
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
  out.duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
  const refs = ['aria-controls', 'aria-labelledby', 'aria-describedby', 'commandfor', 'popovertarget', 'interestfor', 'for', 'list', 'anchor']
  out.missing = [...new Set(refs.flatMap((a) => [...last.querySelectorAll(`[${a}]`)].flatMap((e) =>
    e.getAttribute(a).split(' ').filter((id) => id && !document.getElementById(id)).map((id) => `${a}=${id}`))))]
  return out
}
const brief = (r) => Object.entries(r).filter(([, v]) => v.length).map(([k, v]) => `${k}: ${v.join(', ')}`).join('; ')

async function paste({ page, blank }, html, times, form) {
  const copies = `<div class="copy">${html}</div>`.repeat(times)
  await blank(`${form ? `<form>${copies}</form>` : copies}${scripts}`)
  return page.evaluate(press)
}
// Pasted twice into a bare page, and once inside a form.
const ways = [['twice', 2, false], ['in a form', 1, true]]

async function read(page, base, file) {
  await page.goto(`${base}/dev/${file}`)
  await page.waitForLoadState('networkidle')
  return page.evaluate(async () => {
    const dedent = (s) => {
      const lines = s.replaceAll(' data-sample=""', '').split('\n')
      const indent = lines.at(-1).match(/^\s*/)[0]
      return lines.map((l) => (l.startsWith(indent) ? l.slice(indent.length) : l)).join('\n')
    }
    const doc = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html')
    const attrs = (html) => {
      const t = document.createElement('template'); t.innerHTML = html
      return [...t.content.querySelectorAll('*')].map((e) => [e.localName, [...e.attributes].map((a) => `${a.name}="${a.value}"`)])
    }
    const printed = [...document.querySelectorAll('[data-sample] + details code')].map((c) => c.textContent)
    const authored = [...doc.querySelectorAll('[data-sample]')].map((e) => dedent(e.outerHTML))
    const head = (h) => h.match(/<[\w-]+/)[0] + (h.match(/aria-label="[^"]*"/)?.[0] ?? '')
    return {
      printed, authored,
      order: printed.length === authored.length && printed.every((p, i) => head(p) === head(authored[i])),
      added: printed.map((p, i) => {
        const before = attrs(authored[i] ?? '')
        const after = attrs(p)
        if (before.length !== after.length) return `elements ${before.length} -> ${after.length}`
        return [...new Set(after.flatMap(([, a], j) => a.filter((x) => !before[j][1].includes(x)).map((x) => (/^(id|commandfor|aria-labelledby)=/.test(x) ? x : x.split('=')[0]))))].join(' ')
      }),
    }
  })
}

await probe('dev samples: printed and authored, pasted', async (t) => {
  const { page, base, see, expect, engine } = t
  const all = []
  for (const file of pages) {
    const r = await read(page, base, file)
    if (!r.order) expect(`${file} source order`, r.order, true)
    r.printed.forEach((p, i) => all.push({ id: `${file} #${i + 1}`, printed: p, authored: r.authored[i], added: r.added[i] }))
    // does the printed markup follow use?
    const changed = await page.evaluate(async () => {
      const codes = () => [...document.querySelectorAll('[data-sample] + details code')].map((c) => c.textContent)
      const before = codes()
      document.addEventListener('submit', (e) => e.preventDefault(), { capture: true })
      for (const s of document.querySelectorAll('[data-sample]')) for (const e of [s, ...s.querySelectorAll('button, summary, input')]) if (e.matches('button, summary, input[type=checkbox], input[type=radio]')) e.click()
      await new Promise((d) => setTimeout(d, 100))
      return codes().flatMap((c, i) => (c === before[i] ? [] : [i + 1]))
    })
    if (changed.length && engine === 'chromium') see(`${file} printed changes on use, samples`, changed)
  }
  see('samples', all.length)
  const callouts = all.filter((s) => s.id.startsWith('callout') && !s.authored.includes('insufferable-'))
  see('control callouts without an element inside', callouts.length)
  expect('control: they print as written', callouts.every((s) => s.printed === s.authored), true)
  if (engine === 'chromium') for (const s of all) if (s.added) see(`added ${s.id}`, s.added)
  for (const kind of ['printed', 'authored']) {
    for (const [way, times, form] of ways) {
      for (const s of all) {
        const r = brief(await paste(t, s[kind], times, form))
        if (r) see(`${kind} ${way} ${s.id}`, r)
      }
    }
  }
})

await probe('fences in the documents, pasted', async (t) => {
  t.see('fences', fences.length)
  for (const f of fences) for (const [way, times, form] of ways) {
    const r = brief(await paste(t, f.html, times, form))
    if (r) t.see(`${way} ${f.id}`, r)
  }
  await t.blank(`<form>${fences.find((f) => f.id.startsWith('pagination')).html}</form>${scripts}`)
  await t.page.locator('a[aria-disabled=true]').click({ force: true })
  t.expect('the pagination link called disabled, followed', new URL(t.page.url()).search, '?p=1')
})

await probe('a command in a form', async (t) => {
  for (const [what, html] of [['untyped', '<button commandfor="d" command="show-modal">Open</button>'], ['typed (the control)', '<button type="button" commandfor="d" command="show-modal">Open</button>']]) {
    await t.blank(`<form>${html}</form><dialog id="d">d</dialog>`)
    await t.page.click('button')
    t.expect(`${what} button in a form opens`, await t.page.isVisible('#d'), what !== 'untyped')
  }
})

await probe('printed markup beside other markup', async ({ page, base, blank, see, expect }) => {
  const tabs = (await read(page, base, 'tabs.html'))
  const whole = '<div id="apple">apple</div><div id="pear">pear</div>'
  for (const kind of ['printed', 'authored']) {
    // The same list twice, ids of the panels made different by hand, as a careful person would.
    const copy = (p) => `<section class="${p}">${tabs[kind][1].replaceAll('aria-controls="', `aria-controls="${p}-`)}<div id="${p}-peat">${p} peat</div><div id="${p}-star">${p} star</div></section>`
    await blank(`${copy('one')}${copy('two')}${scripts}`)
    await page.click('.two button:nth-child(2)')
    expect(`${kind} twice: Star in the second copy shows its own panel`, await page.isVisible('#two-star'), true)
  }
  const hand = '<insufferable-tabs aria-label="Mine"><button aria-controls="a">A</button><button aria-controls="b">B</button></insufferable-tabs><div id="a">a</div><div id="b">b</div>'
  const panels = '<div id="apple">apple</div><div id="pear">pear</div><div id="fig">fig</div>'
  for (const kind of ['printed', 'authored']) {
    await blank(`${hand}<section id="second">${tabs[kind][0]}${panels}</section>${scripts}`)
    const ids = await page.$$eval('insufferable-tabs', (all) => all.map((e) => e.id))
    await page.click('#second button:nth-child(2)')
    see(`${kind} after a hand-written list: ids`, ids)
    expect(`${kind}: the pasted Pear shows the pear`, await page.isVisible('#pear') && !(await page.isVisible('#apple')), true)
  }
  // With the script not there yet (or never): what Tab reaches.
  const toolbar = await read(page, base, 'toolbar.html')
  for (const kind of ['printed', 'authored']) {
    await blank(`<button id="before">before</button>${toolbar[kind][0]}`)
    await page.focus('#before')
    const reached = new Set()
    for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); const l = await page.evaluate(() => (document.activeElement.parentElement?.localName === 'insufferable-toolbar' ? document.activeElement.textContent.trim() : '')); if (l) reached.add(l) }
    see(`${kind} toolbar without script, Tab reaches`, [...reached])
  }
}, { engines: ['chromium'] })

// The starter, built as a person would, served from its own folder.
const dir = mkdtempSync(join(tmpdir(), 'insufferable-copied-'))
execFileSync('node', [join(root, 'scripts/cli.mjs'), 'init', dir], { stdio: 'pipe' })
execFileSync('node', [join(root, 'scripts/cli.mjs'), 'build', join(dir, 'insufferable.config.json')], { stdio: 'pipe' })
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json' }
const shots = process.env.SHOTS

async function starter(page, { without } = {}) {
  await page.unrouteAll()
  await page.route('http://starter.test/**', (route) => {
    const path = new URL(route.request().url()).pathname
    const file = join(dir, path === '/' ? 'index.html' : path)
    if (without === extname(file) || !existsSync(file)) return route.abort()
    route.fulfill({ contentType: types[extname(file)], body: readFileSync(file) })
  })
  await page.goto('http://starter.test/')
  await page.waitForLoadState('load')
}
const state = (page) => page.evaluate(() => ({
  visible: document.body.innerText.replace(/\n+/g, ' / '),
  overflow: document.documentElement.scrollWidth - innerWidth,
  roles: [...document.querySelectorAll('[role]')].map((e) => e.getAttribute('role')),
}))
const shot = (page, name, engine) => shots && page.screenshot({ path: join(shots, `starter-${name}-${engine}.png`), fullPage: true })

await probe(`the starter (${basename(dir)})`, async ({ page, see, engine }) => {
  for (const [name, set] of [['plain', {}], ['no-script', { without: '.js' }], ['320', {}], ['print', {}], ['no-css', { without: '.css' }]]) {
    await page.setViewportSize({ width: name === '320' ? 320 : 900, height: 700 })
    await page.emulateMedia({ media: name === 'print' ? 'print' : 'screen' })
    await starter(page, set)
    see(name, await state(page))
    await shot(page, name, engine)
    if (name === 'plain') {
      await page.click('text=Pear'); see('after Pear', (await state(page)).visible)
      await page.emulateMedia({ media: 'print' }); see('paper after choosing Pear', (await state(page)).visible)
    }
    if (name === 'no-script') { await page.click('text=Pear'); see('press Pear without script', (await state(page)).visible) }
  }
})
await probe('the starter, scripting off', async ({ page, see, engine }) => {
  await starter(page)
  await page.click('text=A button')
  see('scripting off', await state(page))
  await shot(page, 'scripting-off', engine)
}, { engines: ['chromium'], javaScriptEnabled: false })

await probe('the demo: the error written into Kilograms', async ({ page, base, see, expect }) => {
  await page.goto(`${base}/dev/demo.html`)
  await page.click('button[aria-controls=pantry]')
  const kilos = page.getByLabel('Kilograms')
  await kilos.fill('5')
  expect('aria-invalid after typing 5', await kilos.getAttribute('aria-invalid'), 'true')
  see('message still shown', await page.isVisible('#most'))
}, { engines: ['chromium'] })
