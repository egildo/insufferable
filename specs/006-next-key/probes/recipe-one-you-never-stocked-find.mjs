// "Find a file" as a search with links (A) and as a combobox where a choice is a departure (B); then commands in a dialog (C).
// The probe plays the server for A: it writes the links for ?q= into the page, so A runs with script off.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const file = '/specs/006-next-key/probes/recipe-one-you-never-stocked-find.html'
const source = readFileSync(new URL('./recipe-one-you-never-stocked-find.html', import.meta.url), 'utf8')
const files = JSON.parse(source.match(/const files = (\[.*\])/)[1].replaceAll("'", '"'))
const served = (url) => {
  const q = new URL(url).searchParams.get('q') ?? ''
  const hits = q.trim() ? files.filter((f) => f.toLowerCase().includes(q.trim().toLowerCase())) : []
  return source.replace('name="q"', `name="q" value="${q.replaceAll('"', '&quot;')}"`)
    .replace('<ul id="results"></ul>', `<ul id="results">${hits.map((f) => `<li><a href="#${f.replace(/\W+/g, '-')}">${f}</a></li>`).join('')}</ul>`)
    .replace('<section id="A" hidden>', '<section id="A">')
}
const server = (context) => context.route(/find\.html\?c=A/, (route) => route.fulfill({ contentType: 'text/html', body: served(route.request().url()) }))

const tools = (page, base) => ({
  open: async (query, { module_ = true } = {}) => {
    await page.goto(`${base}${file}?${query}`)
    if (module_ && !query.startsWith('c=A')) await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  },
  press: async (...keys) => { for (const key of keys) await page.keyboard.press(key); await page.waitForTimeout(150) },
  type: async (selector, text) => { await page.focus(selector); await page.keyboard.type(text) },
  state: () => page.evaluate(() => ({
    hash: location.hash, q: new URLSearchParams(location.search).get('q'),
    field: document.querySelector(location.search.includes('c=A') ? '[name=q]' : '#find').value,
    focus: ((a) => a === document.body ? 'body' : a.id || a.getAttribute('name') || a.textContent.trim())(document.activeElement),
  })),
  links: () => page.$$eval('#results a', (all) => all.map((a) => a.textContent)),
  heard: () => page.evaluate(() => window.heard),
})

await probe('A: links, with script', async ({ page, base, see, expect }) => {
  await server(page.context())
  const { open, press, type, state, links } = tools(page, base)
  const q = '[name=q]'
  await open('c=A'); await type(q, 'comb'); expect('links as typed', await links(), ['src/components/combobox.ts'])
  await press('Enter'); see('one hit, Enter', await state()); expect('  Enter with one hit does not depart', (await state()).hash, '')
  await press('Tab'); see('  Tab', await state()); await press('Tab'); see('  Tab again', await state()); await press('Enter'); see('  then Enter', await state())
  await open('c=A'); await type(q, 'insp'); await press('Enter'); expect('two hits, Enter: results page', [(await links()).length, (await state()).hash, (await state()).q], [2, '', 'insp'])
  await open('c=A'); await type(q, 'src/keys.ts'); await press('Enter'); see('exact name, Enter', await state()); expect('  still not departed', (await state()).hash, '')
  await open('c=A'); await type(q, 'insp'); await press('ArrowDown'); see('Down', await state()); await press('Enter'); see('  then Enter', await state())
  await open('c=A'); await type(q, 'insp'); await press('Tab', 'Tab', 'Tab'); see('typed, Tab three times', await state()); expect('leaving goes nowhere', (await state()).hash, '')
  await open('c=A'); await type(q, 'insp'); await press('Escape'); see('Escape', { ...await state(), links: await links() })
  await open('c=A'); await type(q, 'comb')
  expect('address of a hit', await page.getAttribute('#results a', 'href'), '#src-components-combobox-ts')
  for (const [what, how] of [['Meta+click', { modifiers: ['Meta'] }], ['middle click', { button: 'middle' }]]) {
    const other = page.context().waitForEvent('page', { timeout: 3000 }).catch(() => null)
    await page.click('#results a', { ...how, timeout: 5000 }).catch(() => see(`${what}: the driver never finished it`)) // the test's WebKit sometimes hangs on the middle button
    const opened = await other
    see(what, { newTab: opened ? new URL(opened.url()).hash : null, here: (await state()).hash })
    await opened?.close()
  }
  await page.click('#results a'); see('click a hit', await state()); expect('  arrived', (await state()).hash, '#src-components-combobox-ts')
  await page.goBack(); see('  Back', { ...await state(), links: await links() })
  // the same from a results page that came from the server
  await open('c=A'); await type(q, 'insp'); await press('Enter'); await page.click('#results a'); await page.goBack(); see('results page, click, Back', { ...await state(), links: (await links()).length })
  await page.goBack(); see('  Back again', await state())
})

await probe('A: no script', async ({ page, base, see, expect }) => {
  await server(page.context())
  const { open, press, type, state, links } = tools(page, base)
  await open('c=A', { module_: false }); await type('[name=q]', 'insp'); await press('Enter')
  expect('Enter: results from the server', await links(), ['src/inspect/app.js', 'src/inspect/find.js'])
  await page.click('#results a'); expect('click a hit', (await state()).hash, '#src-inspect-app-js')
  see('  state', await state())
  await page.goBack(); see('  Back', { ...await state(), links: await links() })
}, { javaScriptEnabled: false })

for (const c of ['B', 'value']) {
  await probe(`${c}: combobox`, async ({ page, base, see, expect }) => {
    const { open, press, type, state, heard } = tools(page, base)
    const start = async () => { await open(`c=${c}`); await type('#find', '') }
    const run = async (what, text, keys, hash) => {
      await start(); await page.keyboard.type(text); await press(...keys)
      see(what, { ...await state(), heard: await heard() })
      if (hash !== undefined) expect(`  ${what}: where`, (await state()).hash, hash)
    }
    await run('two hits, Enter', 'insp', ['Enter'], '')
    await run('one hit, Enter', 'comb', ['Enter'], '')
    await run('exact name, Enter', 'src/keys.ts', ['Enter'], c === 'B' ? '' : '#src-keys-ts')
    await run('Down, Enter', 'insp', ['ArrowDown', 'Enter'], '#src-inspect-app-js')
    await run('  then Tab: heard again?', 'insp', ['ArrowDown', 'Enter', 'Tab'])
    await run('partial name, Tab', 'insp', ['Tab'], '')
    await run('full name, Tab (leaving)', 'src/keys.ts', ['Tab'], c === 'B' ? '' : '#src-keys-ts')
    await run('Escape, Escape', 'insp', ['Escape', 'Escape'], '')
    await run('Down, Meta+Enter', 'insp', ['ArrowDown', 'Meta+Enter'])
    for (const [what, how] of [['Meta+click on an option', { modifiers: ['Meta'] }], ['middle click on an option', { button: 'middle' }]]) {
      await start(); await page.keyboard.type('comb')
      const other = page.context().waitForEvent('page', { timeout: 3000 }).catch(() => null)
      await page.click('[role=option]', { ...how, timeout: 5000 }).catch(() => see(`${what}: the driver never finished it`))
      const opened = await other
      see(what, { newTab: !!opened, here: (await state()).hash })
      await opened?.close()
    }
    await start(); await page.keyboard.type('comb'); see('an option has an href', await page.getAttribute('[role=option]', 'href'))
    await page.click('[role=option]'); expect('click an option', (await state()).hash, '#src-components-combobox-ts'); see('  state', await state())
    await page.goBack(); see('  Back', await state())
  })
}

await probe('B: the module never arrives', async ({ page, base, engine, see }) => {
  await page.route('**/dist/components/combobox.js', (route) => route.abort())
  const { open, press, type, state, heard } = tools(page, base)
  for (const c of ['B', 'value']) {
    if (engine === 'webkit') {
      await open(`c=${c}`, { module_: false }); await type('#find', 'comb'); await press('ArrowDown', 'Enter')
      see(`${c}: chosen from the native list`, { ...await state(), heard: await heard() })
      await press('Tab'); see(`${c}:   then Tab`, { ...await state(), heard: await heard() })
    } else see(`${c}: chosen from the native list`, 'unknown: headless keys do not reach the popup')
    await open(`c=${c}`, { module_: false }); await type('#find', 'src/keys.ts'); await press('Tab')
    see(`${c}: full name typed, Tab`, { ...await state(), heard: await heard() })
  }
})

await probe('C: commands in a dialog', async ({ page, base, see }) => {
  const { open, press, type } = tools(page, base)
  const state = () => page.evaluate(() => ({ open: document.querySelector('dialog').open, runs, heard: heard.map(([trusted]) => trusted) }))
  for (const [what, query] of [['with a Close button, isTrusted', 'c=C'], ['no button, isTrusted', 'c=C&nobutton']]) {
    for (const [keys, text] of [[['Enter'], 'Pri'], [['Enter'], 'Print'], [['ArrowDown', 'Enter'], 'Pri']]) {
      await open(query); await page.click('[command]'); await type('#cmd', text); await press(...keys)
      see(`${what}: ${text}, ${keys.join(' ')}`, await state())
    }
  }
  for (const how of ['neither', 'empty']) {
    await open(`c=C&how=${how}`); await page.click('[command]'); await type('#cmd', 'Pri'); await press('ArrowDown', 'Enter')
    see(`${how}: Pri, Down, Enter`, await state())
  }
})

// Keys from a half-remembered name to the file, with the links already filled by script.
await probe('A: keys to a hit', async ({ page, base, engine, see, expect }) => {
  await server(page.context())
  const { open, press, type, state } = tools(page, base)
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab' // Safari's default leaves links out of Tab
  await open('c=A'); await type('[name=q]', 'comb'); await press(tab, tab, 'Enter')
  expect(`comb, ${tab}, ${tab}, Enter`, (await state()).hash, '#src-components-combobox-ts')
})
