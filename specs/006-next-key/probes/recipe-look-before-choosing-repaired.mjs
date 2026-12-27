// After the strangers: the recipe's own code blocks, read out of the recipe, at the places where one had to guess.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/look-before-choosing.md', import.meta.url), 'utf8')
const [links, treeBlock] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const script = links.slice(links.indexOf('<script'))
// The control: the script as it first stood, which marked the line in the address as current, in every menu.
const marking = `<script type="module">
  const mark = () => {
    for (const link of document.querySelectorAll('nav a')) {
      if (link.href === location.href) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  addEventListener('hashchange', mark)
  mark()
</script>`
const specimen = '/specs/006-next-key/recipes/look-before-choosing'

await probe('look before choosing: repaired', async ({ page, base, engine, blank, see, expect }) => {
  const settle = (ms = 300) => page.waitForTimeout(ms)
  const current = () => page.evaluate(() => [...document.querySelectorAll('[aria-current]')].map((a) => `${a.textContent} ${a.getAttribute('aria-current')}`))
  const open = () => page.evaluate(() => [...document.querySelectorAll('details')].map((d) => d.open))

  // the links, as the recipe prints them, under a site menu that marks the open page
  const site = '<nav aria-label="Notebook"><ul><li><a href="/recipes">Recipes</a></li><li><a href="/blank.html" aria-current="page">Pantry</a></li></ul></nav>'
  const long = '<p style="height:300vh"></p>'
  await blank(site + links + long, { css: false })
  expect('no fragment: the branch is closed, the site menu keeps its mark', [await open(), await current()], [[false], ['Pantry page']])
  await page.evaluate(() => { location.hash = 'jars' }); await settle()
  expect('at #jars: the branch is open, the site menu keeps its mark', [await open(), await current()], [[true], ['Pantry page']])
  await blank(site + links.replace(script, marking) + long, { css: false }); await settle()
  expect('control, the marking script: another value', await current(), ['Pantry location'])
  await page.evaluate(() => { location.hash = 'jars' }); await settle(); await page.evaluate(() => scrollTo(0, 0)); await settle()
  expect('control: at #jars and scrolled back to the top, Jars is still current and Pantry is not', [await page.evaluate(() => scrollY), await current()], [0, ['Jars location']])

  // two levels, and lines that lead to other pages
  await blank(`<nav id="parts"><details><summary>Elsewhere</summary><a href="other.html">Other</a><a href="other.html#jars">Jars elsewhere</a></details><details><summary>Keeping</summary><details><summary>Storing</summary><a href="#jars">Jars</a></details></details><details><summary>Unrelated</summary></details></nav><h2 id="jars">Jars</h2>${script}`, { css: false })
  expect('no fragment: every branch closed', await open(), [false, false, false, false])
  await page.evaluate(() => { location.hash = 'jars' }); await settle()
  expect('every branch above this page\'s line, no other branch', await open(), [false, true, true, false])
  await page.goto('about:blank'); await page.goto(`${base}${specimen}.html#pantry`); await settle()
  expect('the specimen, two levels down', [await open(), await current()], [[true, true], []])

  // the lesser answer for filing a note, and the tree in a form and before its script
  await blank('<form><label><input type="radio" name="folder" value="drafts" checked> Drafts</label><label><input type="radio" name="folder" value="jam"> Jam</label><button>Save</button></form>', { css: false })
  await page.evaluate(() => { window.sent = 0; addEventListener('submit', (event) => { event.preventDefault(); sent++ }) })
  await page.focus('[value=drafts]'); await page.keyboard.press('ArrowDown')
  const answer = () => page.evaluate(() => [String(new URLSearchParams(new FormData(document.forms[0]))), window.sent])
  expect('radio buttons: an arrow changes the answer and sends nothing', await answer(), ['folder=jam', 0])
  await page.click('button'); expect('then Save', await answer(), ['folder=jam', 1])
  const form = `<form>${treeBlock}<input type="hidden" name="folder" value="drafts"></form>`
  await blank(form)
  expect('the tree without its script: all open, nothing takes the focus', await page.evaluate(() => [document.querySelector('[data-key=quince]').checkVisibility(), [...document.querySelectorAll('insufferable-tree, insufferable-tree *')].filter((el) => el.tabIndex >= 0).length]), [true, 0])
  for (const [how, line, want] of [['alone', '', 'folder=drafts'], ['with the hidden field written by the listener', "why.textContent = locked", 'folder=jam']]) {
    await blank(`${line ? form.replace(line, `if (!locked) document.querySelector('[name=folder]').value = event.source.dataset.key\n    ${line}`) : form}<script type="module" src="/dist/components/tree.js"></script>`)
    await page.waitForFunction(() => document.querySelector('[role=tree]'))
    await page.click('[data-key=jam] > span'); await settle()
    expect(`the tree in a form, ${how}: chosen, sent`, await page.evaluate(() => [document.querySelector('[aria-selected=true]').dataset.key, String(new URLSearchParams(new FormData(document.forms[0])))]), ['jam', want])
  }

  // the tree: the recipe's block, then its specimen
  const at = () => page.evaluate(() => document.activeElement.dataset.key ?? document.activeElement.name ?? 'body')
  const chosen = () => page.evaluate(() => document.querySelector('[aria-selected=true]').dataset.key)
  const refuse = async () => {
    await page.waitForFunction(() => document.querySelector('[role=tree]'))
    await page.locator('[data-key=drafts]').focus()
    await page.keyboard.press('End')
    const looked = [await at(), await chosen(), await page.locator('[role=status]').textContent()]
    await page.keyboard.press('Enter')
    return [looked, [await at(), await chosen(), await page.locator('[role=status]').textContent()]]
  }
  const refused = [['archive', 'drafts', ''], ['archive', 'drafts', 'Archive is locked. The note stays where it was.']]
  await blank(`${treeBlock}<script type="module" src="/dist/components/tree.js"></script>`)
  expect('the recipe\'s tree: looked at, then refused', await refuse(), refused)
  await page.goto(`${base}${specimen}-tree.html`)
  expect('the specimen\'s tree: the same', await refuse(), refused)
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
  expect('a row that is not refused is chosen, and the reason goes', [await chosen(), await page.locator('[role=status]').textContent()], ['jam', ''])

  // drawn again
  const redraw = (tabindex) => page.evaluate((tabindex) => {
    const list = document.querySelector('insufferable-tree > ul').cloneNode(true)
    for (const li of list.querySelectorAll('li')) tabindex ? li.setAttribute('tabindex', '-1') : li.removeAttribute('tabindex')
    window.draw(list)
  }, tabindex)
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
  await redraw(true); await settle()
  expect('drawn again inside an open branch: focus, selection', [await at(), await chosen()], ['quince', 'jam'])
  await page.locator('[name=note]').focus()
  await redraw(true); await settle()
  expect('drawn again while the person types elsewhere', await at(), 'note')
  await page.locator('[data-key=quince]').focus()
  await redraw(false); await settle()
  expect('control: rows with no tabindex cannot be focused at once', await at(), 'body')

  // an address written by every row passed, as when an arrow is held down: 300 writes at once. WebKit stops taking them.
  const many = async (how) => {
    await blank('<p>here</p>', { css: false })
    return page.evaluate(async (how) => {
      let error = '', timer
      const write = { hash: (to) => { location.hash = to }, replace: (to) => location.replace(to), state: (to) => history.replaceState(null, '', to) }
      write.rest = (to) => { clearTimeout(timer); timer = setTimeout(write.state, 200, to) }
      for (let i = 0; i < 300; i++) try { write[how]('#r' + i) } catch (e) { error ||= e.name }
      await new Promise((done) => setTimeout(done, 700))
      return [location.hash, error]
    }, how)
  }
  const webkit = engine === 'webkit'
  for (const how of ['hash', 'replace']) {
    const [hash, error] = await many(how)
    see(`${how}, 300 rows: address reached, error`, [hash, error])
    expect(`${how}: the address keeps up`, hash === '#r299', !webkit)
  }
  expect('history.replaceState, 300 rows: address reached, error', await many('state'), webkit ? ['#r99', 'SecurityError'] : ['#r299', ''])
  expect('the same, written once the arrows rest', await many('rest'), ['#r299', ''])
  const one = async (how, id) => {
    await blank('<p>here</p><h2 id="r5" style="margin-top:300vh">Five</h2><p style="height:200vh"></p>', { css: false })
    await page.evaluate(([how, id]) => how === 'location.replace' ? location.replace(id) : history.replaceState(null, '', id), [how, id]); await settle()
    return page.evaluate(() => scrollY > 0)
  }
  expect('location.replace to a fragment the page has: moved', await one('location.replace', '#r5'), true)
  expect('location.replace to a fragment it lacks: moved', await one('location.replace', '#r6'), false)
  expect('history.replaceState: moved', await one('history.replaceState', '#r5'), false)
})
