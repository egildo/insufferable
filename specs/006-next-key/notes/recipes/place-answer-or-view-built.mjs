// A stranger's build of recipes/place-answer-or-view.md, tried. The page is served as /pantry by a stand-in server.
import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const source = readFileSync(new URL('./place-answer-or-view-built.html', import.meta.url), 'utf8')
const only = async (name, run, see) => { try { await run() } catch (e) { see(`${name} THREW`, e.message.split('\n')[0]) } }

await probe('place, answer or view: built from the recipe', async ({ page, base, see, expect }) => {
  let html = source
  const context = page.context()
  await context.route(/\/(pantry|recipes|export)(\?|$)/, (route) => {
    const url = new URL(route.request().url())
    const body = url.pathname === '/pantry' ? html : `<title>${url.pathname}</title><p>${url.search}</p>`
    route.fulfill({ contentType: 'text/html', body })
  })
  const state = () => page.evaluate(() => ({
    hash: location.hash,
    selected: [...document.querySelectorAll('#order > button')].filter((b) => b.getAttribute('aria-selected') === 'true').map((b) => b.value),
    shown: ['by-variety', 'by-date'].filter((id) => document.getElementById(id).checkVisibility()),
  }))
  const tab = (name) => page.getByRole('tab', { name })
  const open = async (at = '/pantry') => { await page.goto('about:blank'); await page.goto(base + at); await page.waitForTimeout(250) }

  await only('tabs by keyboard', async () => {
    await page.goto(`${base}/recipes`)
    await page.goto(`${base}/pantry`)
    const length = await page.evaluate(() => history.length)
    await tab('By variety').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(150)
    expect('Right', await state(), { hash: '#order=date', selected: ['date'], shown: ['by-date'] })
    expect('focus', await page.evaluate(() => document.activeElement.value), 'date')
    expect('history steps added', await page.evaluate(() => history.length) - length, 0)
    expect('title', await page.title(), 'Pantry · Notebook of preserves')
    await page.reload(); await page.waitForTimeout(250)
    expect('reload', (await state()).shown, ['by-date'])
    await page.evaluate(() => { location.hash = '#order=variety' }); await page.waitForTimeout(150)
    expect('pasted address', (await state()).shown, ['by-variety'])
    await page.goBack(); await page.waitForTimeout(250)
    see('Back after pasting (a step of its own)', { path: new URL(page.url()).pathname, ...(new URL(page.url()).pathname === '/pantry' ? await state() : {}) })
  }, see)

  await only('copied address', async () => {
    await open('/pantry#order=date')
    expect('opened afresh', (await state()).shown, ['by-date'])
  }, see)

  await only('link elsewhere in the page', async () => {
    await open('/pantry#order=date')
    await page.getByRole('link', { name: 'To the export' }).click()
    expect('tab stays', (await state()).shown, ['by-date'])
    await page.reload(); await page.waitForTimeout(250)
    expect('reload forgets', (await state()).shown, ['by-variety'])
  }, see)

  await only('search and page numbers', async () => {
    await open('/pantry#order=date')
    await page.fill('#q', 'quince'); await page.press('#q', 'Enter'); await page.waitForURL(/q=quince/); await page.waitForTimeout(250)
    see('after a search', { url: page.url().replace(base, ''), field: await page.inputValue('#q'), ...(await state()) })
    await open('/pantry#order=date')
    await page.getByRole('link', { name: '2', exact: true }).click(); await page.waitForURL(/page=2/); await page.waitForTimeout(250)
    see('after page 2', { url: page.url().replace(base, ''), ...(await state()) })
  }, see)

  await only('radio and export', async () => {
    await open()
    await page.getByRole('radio', { name: 'Pantry' }).check()
    await page.reload(); await page.waitForTimeout(250)
    see('unsent choice after reload, pantry checked', await page.isChecked('[name=part][value=pantry]'))
    await page.check('[name=part][value=pantry]')
    await page.getByRole('button', { name: 'Export' }).click(); await page.waitForURL(/export/)
    see('sent', page.url().replace(base, ''))
    await page.goBack(); await page.waitForTimeout(250)
    see('Back after sending, pantry checked', await page.isChecked('[name=part][value=pantry]'))
  }, see)

  await only('list or grid', async () => {
    await open()
    await page.getByRole('radio', { name: 'Grid' }).check()
    see('grid', await page.$eval('#by-variety ul', (u) => getComputedStyle(u).display))
    await open('/pantry?draw=grid')
    see('grid asked in the address', await page.isChecked('[value=grid]'))
  }, see)

  await only('marks', async () => {
    await open()
    const look = () => page.$$eval('nav', (navs) => navs.map((nav) => {
      const links = [...nav.querySelectorAll('a[href]')]
      const paint = (a) => { if (!a) return null; const s = getComputedStyle(a); return [s.color, s.fontWeight, s.textDecorationLine, s.backgroundColor].join(' | ') }
      return { nav: nav.ariaLabel, current: paint(links.find((a) => a.ariaCurrent)), other: paint(links.find((a) => !a.ariaCurrent)) }
    }))
    await page.setViewportSize({ width: 900, height: 700 })
    see('marks', await look())
    see('lists drawn', await page.$$eval('nav ul, nav ol', (l) => l.map((u) => `${u.className || '(none)'}: ${getComputedStyle(u).display} ${getComputedStyle(u).listStyleType}`)))
    see('icons', await page.$$eval('insufferable-icon', (all) => all.map((i) => `${Math.round(i.getBoundingClientRect().width)}px ${i.innerHTML.slice(0, 30) || getComputedStyle(i).maskImage.slice(0, 30)}`)))
    await page.emulateMedia({ forcedColors: 'active' })
    see('forced colours', await look())
    see('forced colours tabs', await page.$$eval('#order > button', (all) => all.map((b) => { const s = getComputedStyle(b); return [b.getAttribute('aria-selected'), s.color, s.backgroundColor, s.borderBottomColor, s.boxShadow].join(' | ') })))
    await page.emulateMedia({ forcedColors: 'none' })
  }, see)

  await only('disabled previous', async () => {
    await open()
    const before = page.url()
    await page.locator('[aria-label="Previous page"]').click({ force: true })
    expect('click goes nowhere', page.url(), before)
    if (!page.context().browser().browserType().name().includes('webkit')) { // WebKit does not Tab to links by default
      await page.locator('#by-variety').click(); await page.keyboard.press('Tab')
      expect('Tab from the panel skips the disabled item', await page.evaluate(() => document.activeElement.textContent.trim()), '1')
    }
    const x = () => page.getByRole('link', { name: '1', exact: true }).evaluate((a) => a.getBoundingClientRect().x)
    const kept = await x()
    await page.$eval('[aria-label="Previous page"]', (a) => a.closest('li').remove())
    see('"1" moves by px without the item', kept - await x())
  }, see)

  await only('phone menu', async () => {
    await page.setViewportSize({ width: 390, height: 700 })
    await open()
    const menu = () => page.$eval('#site-menu', (n) => ({ open: n.matches(':popover-open'), visible: n.checkVisibility(), position: getComputedStyle(n).position, button: document.querySelector('[popovertarget]').checkVisibility() }))
    see('narrow', await menu())
    await page.click('[popovertarget=site-menu]'); see('narrow, open', await menu())
    await page.setViewportSize({ width: 900, height: 700 }); see('turned while open', await menu())
    await page.keyboard.press('Escape'); see('after Escape', await menu())
  }, see)

  await only('no script', async () => {
    await context.route('**/dist/components/*.js', (r) => r.abort())
    await open()
    expect('both panels', (await state()).shown, ['by-variety', 'by-date'])
    await page.getByRole('button', { name: 'By date' }).click()
    expect('button does nothing', page.url().replace(base, ''), '/pantry')
    // the failing version: tabs inside a form, no type
    html = source.replace('<insufferable-tabs', '<form action="/export"><insufferable-tabs').replace('</insufferable-tabs>', '</insufferable-tabs></form>').replaceAll('type="button" value=', 'value=')
    await open()
    await page.getByRole('button', { name: 'By date' }).click(); await page.waitForTimeout(300)
    see('no type, in a form, before script', page.url().replace(base, ''))
    await context.unroute('**/dist/components/*.js')
    await open()
    await tab('By date').click(); await page.waitForTimeout(250)
    see('no type, in a form, with script', { url: page.url().replace(base, ''), ...(await state()) })
    html = source
  }, see)

  await only('script order', async () => {
    const script = source.slice(source.lastIndexOf('<script type="module">'))
    html = source.replace(script, '').replace('<link rel="stylesheet"', `${script}<link rel="stylesheet"`)
    await open('/pantry#order=date')
    see('address script written above the tabs.js tag, opened at #order=date', await state())
    html = source
  }, see)
})
