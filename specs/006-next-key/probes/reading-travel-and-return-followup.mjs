// Follow-up: Firefox and a target that begins with a link; Back inside a scrolling pane; Back to an entry that has a fragment.
import { probe } from './browser.mjs'

const tall = (n) => '<p style="height:400px">filler</p>'.repeat(n)

await probe('travel and return, follow-up', async ({ page, base, engine, blank, see }) => {
  const TAB = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(250) }
  const load = async (html) => { await page.goto('about:blank'); await blank(html); await page.waitForTimeout(200) }
  const active = () => page.evaluate(() => document.activeElement.id || document.activeElement.tagName.toLowerCase())

  for (const [label, inner] of [
    ['target begins with a link', '<p><a href="#" id="one">one</a> <a href="#" id="two">two</a></p>'],
    ['target is a list of links', '<ul><li><a href="#" id="one">one</a></li><li><a href="#" id="two">two</a></li></ul>'],
    ['words before the first link (control)', '<p>See <a href="#" id="one">one</a> <a href="#" id="two">two</a></p>'],
  ]) for (const ti of ['', ' tabindex="-1"']) {
    await load(`<a href="#t" id="skip">skip</a> <a href="#">other</a><div id="t"${ti}>${inner}</div>`)
    await key(TAB); await key('Enter'); await key(TAB)
    see(`${label}${ti}: next Tab`, await active())
  }

  for (const where of ['page', 'pane']) {
    const body = `<a href="#far" id="go">go</a>${tall(3)}<a href="#far" id="go2">go from the middle</a>${tall(4)}<h2 id="far">far</h2>${tall(3)}`
    await load(where === 'page' ? body : `<style>html,body{height:100%;margin:0}.p{height:100%;overflow:auto}</style><div class="p">${body}</div>`)
    const y = () => page.evaluate(() => Math.round(document.querySelector('.p')?.scrollTop ?? scrollY))
    await page.evaluate(() => { go2.scrollIntoView({ block: 'center' }); go2.focus({ preventScroll: true }) })
    const before = await y(); await key('Enter'); const jumped = await y(); await page.goBack(); await page.waitForTimeout(400)
    see(`${where}: before / after jump / after Back`, `${before} / ${jumped} / ${await y()}`)
  }

  for (const hash of ['', '#mid']) {
    await load(`${tall(2)}<h2 id="mid">mid</h2>${tall(4)}<a href="#far" id="go">go</a>${tall(4)}<h2 id="far">far</h2>${tall(3)}`)
    if (hash) { await page.goto('about:blank'); await page.goto(`${base}/blank.html${hash}`); await page.waitForTimeout(300) }
    await page.evaluate(() => { go.scrollIntoView({ block: 'center' }); go.focus({ preventScroll: true }) }); await page.waitForTimeout(300)
    const before = await page.evaluate(() => Math.round(scrollY)); await key('Enter'); await page.goBack(); await page.waitForTimeout(400)
    see(`entry URL ${hash || 'without fragment'}: scrolled to / after Back`, `${before} / ${await page.evaluate(() => Math.round(scrollY))}`)
  }
}, { viewport: { width: 800, height: 600 } })
