// The page's blocks as printed, with nothing of the kit on the page; for the tab, a small tab list written here by the ARIA Authoring Practices.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { probe, serve } from './lib.mjs'
const page_ = readFileSync(new URL('../../../docs/recipes/link-tab-or-radio.md', import.meta.url), 'utf8')
const [html, style, drawn, mistake] = [...page_.matchAll(/^```html(?: wrong)?\n([\s\S]*?)^```/gm)].map((m) => m[1])
const views = ['Details', 'History', 'Files', 'Notes']
const filler = '<p style="height:3000px">.</p>'

// what the server sends: the printed page, with each view's own title and the mark moved
const view = (path, extra) => {
  const name = views.find((v) => path.endsWith(`/${v.toLowerCase()}`)) ?? 'Details'
  const href = name === 'Details' ? '/batches/12' : `/batches/12/${name.toLowerCase()}`
  return html.replace('<title>Details', `<title>${name}`).replace(' aria-current="page"', '').replace(`href="${href}"`, `href="${href}" aria-current="page"`) + extra + filler
}

// the tab list: one tab stop, arrows that also choose, panels hidden by the script only
const script = `<script>{
  const list = document.querySelector('[data-tabs]'), tabs = [...list.children]
  const panel = (t) => document.getElementById(t.dataset.for)
  const select = (tab) => tabs.forEach((t) => { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; panel(t).hidden = t !== tab })
  list.setAttribute('role', 'tablist')
  tabs.forEach((t) => { t.id = 'tab-' + t.dataset.for; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', t.dataset.for); Object.assign(panel(t), { tabIndex: 0 }); panel(t).setAttribute('role', 'tabpanel'); panel(t).setAttribute('aria-labelledby', t.id); t.onclick = () => select(t) })
  list.onkeydown = (e) => {
    const i = tabs.indexOf(e.target), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault(); const t = tabs[(to + tabs.length) % tabs.length]; t.focus(); select(t)
  }
  select(tabs[0])
}</script>`
const strip = (labels, type) => `<div data-tabs aria-label="Views">${labels.map((v) => `<button ${type} data-for="${v.toLowerCase()}">${v}</button>`).join('')}</div>`
const tabbed = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Damson jam</title><form action="/sent">${strip(views, 'type="button"')}${views.map((v) => `<section id="${v.toLowerCase()}">${v} of the batch</section>`).join('')}<button id="send">Send</button></form>`

const history = `<!doctype html><html lang="en"><meta charset="utf-8"><title>History</title><a href="/batches/12">Details</a>${drawn}`

// a server, since sending, Back and reload are real only on one
const pages = { '/tabbed': tabbed + script, '/bare': tabbed, '/untyped': tabbed.replaceAll(' type="button"', '') + script, '/drawn': history, '/two': history + drawn, '/wrong': `<!doctype html><html lang="en"><title>wrong</title>${mistake}${filler}` }
const site = await serve(({ path, query }) => path.endsWith('/label') ? `<!doctype html><title>Label, ${query.get('size')}</title><p>label` : path.startsWith('/batches/') ? view(path, '') : pages[path] ?? '<!doctype html><title>sent</title>')
const base = site.at

await probe('link, tab or radio button', async ({ page, engine, expect, blank }) => {
  const at = () => page.url().replace(base, '')
  const details = () => page.goto(`${base}/batches/12`)
  const tabsPage = () => page.goto(`${base}/tabbed`)
  const selected = () => page.locator('[aria-selected=true]').textContent()
  const chosen = () => page.locator('[name=size]:checked').getAttribute('value')
  const opened = async (selector) => {
    const next = page.context().waitForEvent('page', { timeout: 5000 }).then((p) => p, () => null)
    await page.click(selector, { modifiers: ['ControlOrMeta'] })
    const other = await next
    await other?.close()
    return !!other
  }

  console.log(' -- the link')
  await details()
  expect('Ctrl or Cmd with a click opens a new tab', await opened('text=History'), true)
  await page.focus('text=History'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(200)
  expect('arrows leave you on the same page', at(), '/batches/12')
  await details(); await page.evaluate(() => scrollTo(0, 500))
  await page.$eval('a[href$=history]', (a) => a.click()); await page.waitForURL('**/history')
  expect('address, title, mark', [at(), await page.title(), await page.locator('[aria-current=page]').textContent()], ['/batches/12/history', 'History · Damson jam, 2 September', 'History'])
  await page.goBack(); await page.waitForTimeout(500)
  expect('Back: the page before, its title and scroll', [at(), await page.title(), await page.evaluate(() => scrollY)], ['/batches/12', 'Details · Damson jam, 2 September', 500])
  await details(); await page.evaluate(() => document.querySelector('form').prepend(document.querySelector('a[href$=history]')))
  await page.click('text=History'); await page.waitForURL('**/history')
  expect('a form around it sends nothing of it', at(), '/batches/12/history')
  await page.goto(`${base}/batches/12/files`); await page.reload()
  expect('reload: the same page', await page.title(), 'Files · Damson jam, 2 September')

  console.log(' -- the radio button')
  await details()
  expect('Ctrl or Cmd with a click opens none', await opened('[value=large]'), false)
  await details(); await page.focus('[value=small]'); await page.keyboard.press('ArrowRight')
  expect('arrow moves the choice, not the address or title', [await chosen(), at(), await page.title()], ['large', '/batches/12', 'Details · Damson jam, 2 September'])
  await page.reload(); await page.waitForTimeout(300)
  expect('reload of an unsent choice', await chosen(), engine === 'firefox' ? 'large' : 'small')
  await page.check('[value=large]'); await page.click('form button'); await page.waitForURL('**/label?*')
  expect('sent: the choice, the address, the answered title', [at(), await page.title()], ['/batches/12/label?size=large', 'Label, large'])
  await page.goBack(); await page.waitForTimeout(500)
  expect('Back after sending: the form with the choice', [at(), await chosen()], ['/batches/12', 'large'])

  console.log(' -- the tab')
  await details(); await tabsPage()
  expect('Ctrl or Cmd with a click opens none', await opened('role=tab[name="History"]'), false)
  await page.focus('role=tab[name="History"]'); await page.keyboard.press('ArrowRight')
  expect('arrow moves to another tab and shows its panel', [await selected(), await page.isVisible('#files'), await page.isVisible('#history')], ['Files', true, false])
  expect('address and title stay', [at(), await page.title()], ['/tabbed', 'Damson jam'])
  await page.reload()
  expect('reload: the first tab', await selected(), 'Details')
  await page.click('role=tab[name="Notes"]'); await page.goBack(); await page.waitForTimeout(300)
  expect('Back leaves the page', at(), '/batches/12')
  await tabsPage(); await page.click('role=tab[name="Notes"]'); await page.click('#send'); await page.waitForURL('**/sent*').catch(() => {})
  expect('the form sends nothing of the tabs', at(), '/sent?')
  await page.goto(`${base}/untyped`); await page.click('role=tab[name="Notes"]'); await page.waitForTimeout(500)
  expect('a button with no type sends the form', at(), '/sent?')
  await page.goto(`${base}/bare`); await page.click('text=History >> nth=0'); await page.waitForTimeout(300)
  expect('without script: every panel shows, the button does nothing', [await page.locator('section:visible').count(), at()], [4, '/bare'])

  console.log(' -- after the #')
  // a server of our own, since the browser tool hides the part after # from its request too
  const sent = []
  const server = createServer((request, response) => { sent.push(request.url); response.end('<!doctype html><title>x</title>') })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  await page.goto(`http://127.0.0.1:${server.address().port}/notes#c`)
  server.closeAllConnections(); server.close()
  expect('the part after # is not sent', sent[0], '/notes')

  console.log(' -- one list, drawn two ways')
  await page.goto(`${base}/drawn`)
  const line = () => page.$eval('ol', (ol) => { const s = getComputedStyle(ol); return [s.borderInlineStartWidth, s.listStyleType] })
  expect('a list at first', await line(), ['0px', 'decimal'])
  await page.focus('[value=list]'); await page.keyboard.press('ArrowRight')
  expect('an arrow draws the timeline, with no script', await line(), ['3px', 'none'])
  await page.keyboard.press('ArrowLeft')
  expect('and back again', await line(), ['0px', 'decimal'])
  await page.check('[value=timeline]'); await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  expect('nothing is sent, and the address stays', at(), '/drawn')
  expect('one list, of two lines, in both', [await page.getByRole('list').count(), await page.getByRole('listitem').count()], [1, 2])
  expect('the buttons are one named question', (await page.locator('fieldset').ariaSnapshot()).split('\n')[0], '- group "Show as":')
  await page.click('text=Details'); await page.goto(`${base}/drawn`)
  expect('opened afresh, a list again', await line(), ['0px', 'decimal'])
  await page.check('[value=timeline]'); await page.reload(); await page.waitForTimeout(300)
  expect('a reload keeps the timeline in Firefox only', await line(), engine === 'firefox' ? ['3px', 'none'] : ['0px', 'decimal'])
  await page.check('[value=timeline]'); await page.click('text=Details'); await page.waitForURL('**/batches/12'); await page.goBack(); await page.waitForTimeout(500)
  expect('Back may keep the timeline', await line(), ['3px', 'none'])
  await page.goto(`${base}/two`)
  expect('a second list with the same name takes the choice from the first', await page.$$eval('[name=as]', (all) => all.map((i) => i.checked)), [false, false, true, false])

  console.log(' -- list or timeline, drawn as tabs')
  await blank(strip(['List', 'Timeline'], 'type="button"') + ['list', 'timeline'].map((id) => `<ul id="${id}"><li><label><input type="checkbox"> Damson jam</label></ul>`).join('') + script, { css: false })
  await page.check('#list input'); await page.click('role=tab[name="Timeline"]')
  expect('ticked in List, not in Timeline', await page.isChecked('#timeline input'), false)

  console.log(' -- the page as printed, and its strip')
  const look = () => page.$$eval('.views a', (all) => all.slice(0, 2).map((a) => { const s = getComputedStyle(a); return [s.fontWeight, s.borderBottomWidth, s.textDecorationLine, s.color === getComputedStyle(all[1]).color] }))
  // :visited is hidden from scripts, so the pixels are compared: the mark itself against none, on a link never followed
  const pixels = async (attribute) => {
    await blank(`<a href="/never-followed" ${attribute}>Details</a>`, { css: false })
    await page.waitForTimeout(500)
    return page.locator('a').screenshot()
  }
  expect('with no stylesheet the mark changes nothing that is drawn', (await pixels('aria-current="page"')).equals(await pixels('')), true)
  await page.setViewportSize({ width: 240, height: 600 })
  await blank(html + style, { css: false })
  expect('thicker line, bolder words', (await look()).map((l) => l.slice(0, 2)), [['700', '3px'], ['400', '0px']])
  expect('the links wrap, and nothing moves sideways', await page.evaluate(() => [new Set([...document.querySelectorAll('.views a')].map((a) => a.getBoundingClientRect().top)).size > 1, document.documentElement.scrollWidth <= innerWidth]), [true, true])
  expect('all four are still links', await page.getByRole('navigation').getByRole('link').count(), 4)
  await page.setViewportSize({ width: 1000, height: 600 })

  console.log(' -- the mistake')
  await page.goto(`${base}/wrong`)
  expect('two tabs and no links', [await page.getByRole('tab').count(), await page.getByRole('link').count()], [2, 0])
  await page.focus('text=Details'); await page.keyboard.press('ArrowRight')
  expect('Right does nothing', await page.evaluate(() => document.activeElement.textContent), 'Details')
  await page.focus('text=History'); await page.keyboard.press('Space'); await page.waitForTimeout(500)
  expect('Space does not follow', at(), '/wrong')
}, { viewport: { width: 1000, height: 600 } })
site.close()
