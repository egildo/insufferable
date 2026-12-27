// Tries to break recipes/place-answer-or-view.md, with its own markup taken out of the file.
// The breaks were found in the first version of the lines that remember, kept here as `first`. Each runs on that version and on the recipe's own.
// If the kit learns to leave modified keys alone, the first `swallowed` line FAILS, and the recipe's last lines can go.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/place-answer-or-view.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
const [plain, strip, memory, , , pages] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const lists = /  <h2>By variety<\/h2>[\s\S]*?(?=  <h2>Export)/
const first = `<script type="module">
  const tabs = document.getElementById('order')
  const follow = () => {
    const named = [...tabs.children].find((tab) => location.hash === \`#order=\${tab.value}\`)
    if (named) for (const tab of tabs.children) tab.setAttribute('aria-selected', tab === named)
  }
  tabs.addEventListener('command', (event) => {
    if (event.command === '--select') location.replace(\`#order=\${event.source.value}\`)
  })
  addEventListener('hashchange', follow)
  follow()
</script>`
const kit = (s = strip, extra = '', lines = memory) => plain.replace(lists, () => `${s}${lines}${extra}`)
const versions = [['recipe', memory, true], ['first version', first, false]]
const second = strip.replace(/<link[\s\S]*?<\/script>/, '').replace('id="order"', 'id="kind"').replace('Order of the jars', 'Kind').replaceAll('value="variety"', 'value="jam"').replaceAll('value="date"', 'value="paste"').replaceAll('by-variety', 'jams').replaceAll('by-date', 'pastes')
const wait = (page) => page.waitForTimeout(300)

await probe('breaks', async ({ page, base, engine, see, expect }) => {
  const world = {}
  await page.context().route('**/{pantry,recipes}*', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: new URL(route.request().url()).pathname === '/pantry' ? world.html : '<!doctype html><title>Other</title><a href="/recipes">x</a>' }))
  const at = () => page.url().replace(base, '')
  const front = (id = 'order') => page.$eval(`#${id} [aria-selected=true]`, (t) => t.value)
  const ready = async () => { await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait(page) }
  const open = async (html, path = '/pantry', tabs = true) => { world.html = html; await page.goto('about:blank'); await page.goto(`${base}${path}`); if (tabs) await ready() }
  const tab = async (value) => { await page.click(`button[value="${value}"]`); await wait(page) }

  // The keyboard's Back, pressed where the recipe leaves the keyboard.
  // The event is kept at the window on the way down, and asked afterwards whether the page cancelled it.
  const heard = () => page.evaluate(() => { addEventListener('keydown', (e) => { window.last = e }, true) })
  const cancelled = () => page.evaluate(() => window.last.defaultPrevented)
  // Playwright's WebKit has a shortcut of its own, and goes back on Meta+ArrowLeft. The others only show whether the key was cancelled.
  for (const [name, lines, kept] of versions) for (const keys of ['Alt+ArrowLeft', 'Meta+ArrowLeft']) {
    await open(kit(strip, '', lines)); await heard()
    await page.focus('[aria-selected=true]'); await page.keyboard.press('ArrowRight'); await wait(page)
    expect(`${name}, plain Right still chooses`, [await cancelled(), await front()], [true, 'date'])
    const goes = engine === 'webkit' && keys.startsWith('Meta')
    await page.keyboard.press(keys); await wait(page); if (goes) await page.waitForTimeout(500)
    if (goes) expect(`${name}, ${keys} on a tab: goes back`, page.url() === 'about:blank', kept)
    if (!goes || !kept) expect(`${name}, ${keys} on a tab: swallowed, and another tab chosen`, [await cancelled(), (await front()) !== 'date'], [!kept, !kept])
  }
  await open(kit()); await heard()
  await page.focus('nav a'); await page.keyboard.press('Alt+ArrowLeft')
  expect('control, Alt+ArrowLeft on a link: left to the browser', await cancelled(), false)
  // The same walk serves the toolbar and the menu.
  await open(`<!doctype html><title>x</title><script type="module" src="/dist/components/toolbar.js"></script><script type="module" src="/dist/components/menu.js"></script>
    <insufferable-toolbar aria-label="Tools"><button type="button">One</button><button type="button">Two</button></insufferable-toolbar>
    <button type="button" id="opener" commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button type="button">Three</button><button type="button">Four</button></insufferable-menu>`, '/pantry', false)
  await heard(); await wait(page)
  await page.focus('insufferable-toolbar button'); await page.keyboard.press('Alt+ArrowLeft')
  expect('toolbar, Alt+ArrowLeft: swallowed, and moved', [await cancelled(), await page.evaluate(() => document.activeElement.textContent)], [true, 'Two'])
  await page.focus('#opener'); await page.keyboard.press('Enter'); await wait(page); await page.keyboard.press('Alt+ArrowDown')
  expect('menu, Alt+ArrowDown: swallowed, and moved', [await cancelled(), await page.evaluate(() => document.activeElement.textContent)], [true, 'Four'])

  // A tab named in the author's own language, or in two words.
  for (const [name, lines, repaired] of versions) for (const [value, restored] of [['date', true], ['età', repaired], ['by date', repaired], ["l'età (100%)", repaired]]) {
    await open(kit(strip.replace('value="date"', `value="${value}"`), '', lines))
    await tab(value); const hash = await page.evaluate(() => location.hash)
    await page.reload(); await ready()
    expect(`${name}, value "${value}" (${hash}): restored by reload`, (await front()) === value, restored)
  }

  // A second strip on the page.
  await open(kit(strip, second + memory.replaceAll("'order'", "'kind'").replaceAll('#order=', '#kind=')))
  await tab('date'); await tab('paste'); await page.reload(); await ready()
  expect('two strips, reload: the first forgets', [await front(), await front('kind')], ['variety', 'paste'])

  // A kept address that names a tab since disabled.
  const off = strip.replace('value="date"', 'value="date" aria-disabled="true"')
  for (const [name, lines, refused] of versions) {
    await open(kit(off, '', lines), '/pantry#order=date')
    expect(`${name}, address of a disabled tab: in front`, [await front(), await page.isVisible('#by-date')], refused ? ['variety', false] : ['date', true])
    await open(kit(off, '', lines)); await page.click('[value=date]', { force: true }); await wait(page)
    expect(`${name}, the disabled tab pressed: in front, address`, [await front(), await page.evaluate(() => location.hash)], refused ? ['variety', ''] : ['date', '#order=date'])
  }
  await open(kit(off).replace(memory, '')); await page.click('[value=date]', { force: true }); await wait(page)
  expect('control, the same press without the lines: refused', await front(), 'variety')

  // An app that refuses By date by cancelling the command, as tabs.md allows.
  const refusing = `<script>document.addEventListener('command', (e) => { if (e.source.value === 'date') e.preventDefault() }, true)</script>`
  const unasked = memory.replace('!event.defaultPrevented && ', '')
  for (const [name, lines, holds] of [['recipe', memory, true], ['control, not asking defaultPrevented', unasked, false], ['control, no lines', '', true]]) {
    await open(kit(strip, refusing, lines)); await tab('date')
    expect(`${name}, the app cancels the command: in front, address`, [await front(), await page.evaluate(() => location.hash)], holds ? ['variety', ''] : ['date', '#order=date'])
  }

  // The script of Show me all of it, on the same strip: the passage shows, and its address is lost.
  const part = readFileSync(new URL('../recipes/all-or-one-part.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
  const reveal = part.match(/<script type="module">\nimport [\s\S]*?<\/script>/)[0]
  const jar = strip.replace('<li>9 November', '<li id="jar">9 November')
  for (const [name, lines, hash] of [['both scripts', memory, '#order=date'], ['control, only the one that follows links', '', '#jar']]) {
    await open(kit(jar, `<p><a id="to" href="#jar">The jar</a></p>${reveal}`, lines)); await page.click('#to'); await wait(page)
    expect(`${name}, the link: jar shown, address`, [await page.isVisible('#jar'), await page.evaluate(() => location.hash)], [true, hash])
    await open(kit(jar, reveal, lines), '/pantry#jar')
    expect(`${name}, arriving at #jar`, [await page.isVisible('#jar'), await page.evaluate(() => location.hash)], [true, hash])
  }
  await open(kit(jar, '<p><a id="to" href="#jar">The jar</a></p>')); await page.click('#to'); await wait(page)
  expect('only the one that remembers, a link to a part behind the other tab: nothing shows', [await front(), await page.isVisible('#jar')], ['variety', false])

  // The page's own search, pressed with By date in front.
  await open(kit()); await tab('date')
  await page.fill('#q', 'quince'); await page.press('#q', 'Enter'); await page.waitForURL('**q=*'); await ready()
  expect('Find a jar: the tab is forgotten', [at(), await front()], ['/pantry?q=quince', 'variety'])

  // The recipe's page numbers on the answer to its search.
  await open(plain.replace('</main>', `${pages}</main>`), '/pantry?q=quince', false)
  await page.click('.pagination a >> text=2'); await page.waitForURL('**page=2')
  expect('page 2 of a search loses the words', at(), '/pantry?page=2')

  // The specimen's own strip that remembers, and its one list.
  const specimen = '/specs/006-next-key/recipes/place-answer-or-view.html'
  expect('the specimen has the lines printed here', readFileSync(new URL('../recipes/place-answer-or-view.html', import.meta.url), 'utf8').includes(memory.trim()), true)
  await page.goto(`${base}${specimen}`); await ready(); await tab('shelf')
  await page.reload(); await ready(); expect('specimen, By shelf, reload', [await front(), await page.isVisible('#by-shelf')], ['shelf', true])
  await page.check('[name=draw][value=grid]'); expect('specimen, Grid', await page.$eval('#jars', (u) => getComputedStyle(u).display), 'grid')

  // A <base>, as a page served from a folder may carry.
  for (const [name, head, lines, stays] of [['recipe, with a base', '<base href="/recipes">', memory, true], ['first version, with a base', '<base href="/recipes">', first, false], ['control, no base', '', first, true]]) {
    await open(kit(strip, '', lines).replace('<title>', `${head}<title>`)); await tab('date'); await page.waitForTimeout(500)
    expect(`${name}: pressing a tab stays on the page`, at().startsWith('/pantry'), stays)
    see('address', at())
  }

  // Attempt: the icon's script refused. The page numbers must still be seen.
  await page.route('**/icon.js', (route) => route.abort())
  await open(kit().replace('</main>', `${pages}</main>`))
  expect('icon.js refused: Next is still drawn', await page.$eval('[aria-label="Next page"]', (a) => a.getBoundingClientRect().width > 0 && getComputedStyle(a.firstElementChild, '::before').content !== 'none'), true)
  await page.unroute('**/icon.js')

  // Attempt: the kit's script refused, with a kept address.
  await page.route('**/tabs.js', (route) => route.abort())
  world.html = kit(); await page.goto('about:blank'); await page.goto(`${base}/pantry#order=date`); await wait(page)
  expect('tabs.js refused: both lists show', [await page.isVisible('#by-variety'), await page.isVisible('#by-date')], [true, true])
  await page.unroute('**/tabs.js')

  // Attempt: right to left.
  await open(kit().replace('lang="en"', 'lang="en" dir="rtl"'))
  await page.focus('[aria-selected=true]'); await page.keyboard.press('ArrowLeft'); await wait(page)
  expect('rtl: Left goes forward and the address follows', [await front(), await page.evaluate(() => location.hash)], ['date', '#order=date'])
  await open(plain.replace('lang="en"', 'lang="en" dir="rtl"').replace('</main>', `${kit().match(/<link[^>]*>/)[0]}<script type="module" src="/dist/components/icon.js"></script>${pages}</main>`), '/pantry', false)
  await wait(page)
  see('rtl: x of Previous and Next, names of their glyphs', await page.$$eval('.pagination a:has(insufferable-icon)', (all) => all.map((a) => [a.ariaLabel, Math.round(a.getBoundingClientRect().x), a.firstElementChild.getAttribute('name')])))
}, { viewport: { width: 800, height: 700 } })
