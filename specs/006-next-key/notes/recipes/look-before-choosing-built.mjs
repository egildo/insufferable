// The stranger's build of recipes/look-before-choosing.md, and the edges its words leave open.
import { probe } from '../../probes/browser.mjs'

const page_ = '/specs/006-next-key/notes/recipes/look-before-choosing-built.html'
// the recipe's script, copied, for cases its own markup does not reach
const script = `<script type="module">
  const mark = () => { for (const link of document.querySelectorAll('nav a')) { link.removeAttribute('aria-current'); if (link.hash !== location.hash) continue; link.setAttribute('aria-current', 'location'); const branch = link.closest('details'); if (branch) branch.open = true } }
  addEventListener('hashchange', mark); mark()
</script>`

await probe('look before choosing, built by a stranger', async ({ page, base, see, expect, blank }) => {
  const state = () => page.evaluate(() => ({
    hash: location.hash,
    current: [...document.querySelectorAll('nav [aria-current]')].map((a) => a.textContent),
    open: document.querySelector('details').open,
  }))
  const where = () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.dataset.key ?? a.textContent.trim() })
  const chosen = () => page.evaluate(() => document.querySelector('[name=folder]').value)
  const tabs = async (n, key = 'Tab') => { const seen = []; for (let i = 0; i < n; i++) { await page.keyboard.press(key); seen.push(await where()) } return seen }

  // links
  await page.goto(base + page_)
  see('Tab, first two stops', await tabs(2))
  expect('Tab only looks', await state(), { hash: '', current: [], open: false })
  await page.goto(base + page_)
  see('Alt+Tab, first two stops', await tabs(2, 'Alt+Tab'))
  await page.locator('summary').focus()
  await page.keyboard.press('Space')
  expect('Space opens a branch', (await state()).open, true)
  await page.locator('a[href="#jars"]').focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelector('[aria-current]'))
  expect('Enter follows and marks', await state(), { hash: '#jars', current: ['Jars'], open: true })
  await page.goBack()
  await page.waitForFunction(() => !document.querySelector('[aria-current]'))
  expect('Back unmarks', (await state()).current, [])
  await page.goto('about:blank')
  await page.goto(base + page_ + '#jars')
  expect('arriving opens the branch', await state(), { hash: '#jars', current: ['Jars'], open: true })
  await page.goto('about:blank')
  await page.goto(base + page_)
  await page.locator('a[href="#fruit"]').focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(600)
  expect('Space on a link scrolls, does not follow', await page.evaluate(() => [scrollY > 0, location.hash]), [true, ''])

  // edges of the recipe's script
  const tall = '<p style="height:200vh"></p>'
  await blank(`<nav><details><summary>Keeping</summary><details><summary>Storing</summary><a href="#jars">Jars</a></details></details></nav><h2 id="jars">Jars</h2>${script}`, { css: false })
  await page.evaluate(() => { location.hash = 'jars' })
  await page.waitForFunction(() => document.querySelector('[aria-current]'))
  expect('two levels: outer and inner open', await page.evaluate(() => [...document.querySelectorAll('details')].map((d) => d.open)), [false, true])
  await blank(`<nav><a href="other.html">Other page</a> <a href="third.html">Third</a></nav>${script}`, { css: false })
  expect('links to other pages are all marked current', await page.locator('[aria-current]').count(), 2)
  await blank(`<nav><a href="#a">A</a></nav><h2 id="a">A</h2>${script}`, { css: false })
  const look = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('a')); return [s.fontWeight, s.color, s.textDecorationLine, s.backgroundColor, s.outlineStyle].join() })
  const before = await look()
  await page.evaluate(() => { location.hash = 'a' })
  await page.waitForFunction(() => document.querySelector('[aria-current]'))
  expect('the mark alone changes nothing to see', (await look()).split(',')[0], before.split(',')[0])
  see('look before / after', [before, await look()])

  // the address written by arrows
  for (const how of ['location.assign', 'location.replace', 'history.replaceState']) {
    await blank(`<nav><a href="#c">C</a></nav>${tall}<h2 id="a">A</h2><h2 id="b">B</h2><h2 id="c">C</h2>${tall}${script}`, { css: false })
    const got = await page.evaluate(async (how) => {
      const n = history.length
      for (const h of ['#a', '#b', '#c']) {
        if (how === 'history.replaceState') history.replaceState(null, '', h)
        else how === 'location.assign' ? location.assign(h) : location.replace(h)
        await new Promise((done) => setTimeout(done, 100))
      }
      return { added: history.length - n, moved: scrollY > 0, marked: !!document.querySelector('[aria-current]') }
    }, how)
    see(how, got)
  }

  // tree
  await page.goto('about:blank')
  await page.goto(base + page_)
  await page.locator('[data-key=drafts]').focus()
  await page.keyboard.press('ArrowDown')
  expect('arrow moves focus, not selection', [await where(), await chosen()], ['jam', 'drafts'])
  await page.keyboard.press('q')
  expect('letters do not reach a closed branch', await where(), 'jam')
  await page.waitForTimeout(600)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.type('quince p')
  expect('a name with a space', await where(), 'quince')
  await page.keyboard.press('Enter')
  expect('Enter chooses', await chosen(), 'quince')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  expect('refused: focus on it, choice stays', [await where(), await chosen(), await page.locator('#why').textContent()], ['archive', 'quince', 'Archive is locked. The note stays where it was.'])
  const y = await page.evaluate(() => scrollY)
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(400)
  expect('arrow at the end, built to hold the page', await page.evaluate(() => scrollY), y)
  await page.evaluate(() => window.redraw())
  expect('drawn again, focus put back', await where(), 'archive')
  const lost = await page.evaluate(() => { const t = document.getElementById('tree'); t.replaceChildren(...[...t.children].map((n) => n.cloneNode(true))); return document.activeElement === document.body })
  expect('control: drawn again with no memory loses focus', lost, true)
  await page.locator('[name=note]').focus()
  await page.evaluate(() => window.redraw())
  expect('drawn again while typing elsewhere: not moved', await page.evaluate(() => document.activeElement.name), 'note')
  await page.locator('#find').fill('plum')
  await page.locator('#find').press('Enter')
  expect('search only looks', [await where(), await chosen()], ['plum', 'quince'])
  see('tree as exposed', await page.locator('#tree').ariaSnapshot())
})
